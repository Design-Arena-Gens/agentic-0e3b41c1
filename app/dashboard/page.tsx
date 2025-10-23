"use client";
import { Box, Container, TextField, Button, Typography, Card, CardContent, Grid, Alert } from '@mui/material';
import axios from 'axios';
import { useEffect, useState } from 'react';
import Chart from '@/components/Chart';

export default function Dashboard() {
  const [symbol, setSymbol] = useState('AAPL');
  const [history, setHistory] = useState<any[]>([]);
  const [prediction, setPrediction] = useState<any>(null);
  const [error, setError] = useState('');

  const load = async (sym: string) => {
    setError('');
    try {
      const [h, p] = await Promise.all([
        axios.get('/api/stocks/history', { params: { symbol: sym } }),
        axios.get('/api/prediction', { params: { symbol: sym } }),
      ]);
      setHistory(h.data.data);
      setPrediction(p.data);
    } catch (e: any) {
      setError(e.response?.data?.error || 'Failed to load data');
    }
  };

  useEffect(() => { load(symbol); }, []);

  return (
    <Container maxWidth="lg">
      <Box display="flex" alignItems="center" gap={2} mb={2}>
        <TextField size="small" label="Symbol" value={symbol} onChange={e => setSymbol(e.target.value.toUpperCase())} />
        <Button variant="contained" onClick={() => load(symbol)}>Load</Button>
      </Box>
      {error && <Alert severity="error">{error}</Alert>}
      <Grid container spacing={2}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6">Price History</Typography>
              <Chart data={history} />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6">Prediction</Typography>
              {prediction ? (
                <Box>
                  <Typography>Last: {prediction.last?.toFixed(2)}</Typography>
                  <Typography>Avg(10): {prediction.avg?.toFixed(2)}</Typography>
                  <Typography>Predicted: {prediction.predicted?.toFixed(2)}</Typography>
                </Box>
              ) : (
                <Typography>No prediction</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}
