import { Box, Button, Container, Typography } from '@mui/material';
import Link from 'next/link';

export default function HomePage() {
  return (
    <Container maxWidth="md">
      <Box textAlign="center" mt={8}>
        <Typography variant="h3" gutterBottom>
          Stock Market Prediction & Demo Trading
        </Typography>
        <Typography gutterBottom>
          Sign up, verify with OTP, get predictions, and trade with virtual cash.
        </Typography>
        <Box mt={4} display="flex" justifyContent="center" gap={2}>
          <Button variant="contained" component={Link} href="/(auth)/signup">Get Started</Button>
          <Button component={Link} href="/dashboard">Open Dashboard</Button>
        </Box>
      </Box>
    </Container>
  );
}
