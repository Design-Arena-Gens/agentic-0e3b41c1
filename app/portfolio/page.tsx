"use client";
import { Box, Button, Container, TextField, Typography, Card, CardContent, Grid, Alert, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import axios from 'axios';
import { useEffect, useState } from 'react';

export default function PortfolioPage() {
  const [portfolio, setPortfolio] = useState<any>({ balance: 0, holdings: [] });
  const [symbol, setSymbol] = useState('AAPL');
  const [qty, setQty] = useState(1);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const load = async () => {
    setError('');
    try {
      const res = await axios.get('/api/portfolio');
      setPortfolio(res.data);
    } catch (e: any) {
      setError(e.response?.data?.error || 'Failed to load portfolio');
    }
  };

  const trade = async (type: 'buy' | 'sell') => {
    setError('');
    setInfo('');
    try {
      const res = await axios.post(`/api/trades/${type}`, { symbol, quantity: qty });
      setInfo(`${type} @ ${res.data.price}`);
      await load();
    } catch (e: any) {
      setError(e.response?.data?.error || 'Trade failed');
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <Container maxWidth="md">
      <Typography variant="h5" gutterBottom>Portfolio</Typography>
      {error && <Alert severity="error">{error}</Alert>}
      {info && <Alert severity="success">{info}</Alert>}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography>Balance: ${portfolio.balance?.toFixed(2)}</Typography>
        </CardContent>
      </Card>
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box display="flex" gap={2}>
            <TextField label="Symbol" value={symbol} onChange={e => setSymbol(e.target.value.toUpperCase())} />
            <TextField label="Quantity" type="number" value={qty} onChange={e => setQty(parseInt(e.target.value || '0', 10))} />
            <Button variant="contained" onClick={() => trade('buy')}>Buy</Button>
            <Button variant="outlined" onClick={() => trade('sell')}>Sell</Button>
          </Box>
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <Typography variant="h6">Holdings</Typography>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Symbol</TableCell>
                <TableCell>Quantity</TableCell>
                <TableCell>Avg Cost</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {portfolio.holdings?.map((h: any) => (
                <TableRow key={h.symbol}>
                  <TableCell>{h.symbol}</TableCell>
                  <TableCell>{h.quantity}</TableCell>
                  <TableCell>{h.avgCost.toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </Container>
  );
}
