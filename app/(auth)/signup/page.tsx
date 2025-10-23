"use client";
import { Box, Button, Container, TextField, Typography, Alert } from '@mui/material';
import { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [phase, setPhase] = useState<'signup' | 'verify'>('signup');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const router = useRouter();

  const signup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    try {
      const res = await axios.post('/api/auth/signup', { email, password });
      if (res.data.debugOtp) setInfo(`OTP (dev): ${res.data.debugOtp}`);
      setPhase('verify');
    } catch (e: any) {
      setError(e.response?.data?.error || 'Signup failed');
    }
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await axios.post('/api/auth/verify-otp', { email, otp });
      router.push('/dashboard');
    } catch (e: any) {
      setError(e.response?.data?.error || 'Verification failed');
    }
  };

  return (
    <Container maxWidth="sm">
      {phase === 'signup' ? (
        <Box component="form" onSubmit={signup} mt={8} display="grid" gap={2}>
          <Typography variant="h4">Create Account</Typography>
          {error && <Alert severity="error">{error}</Alert>}
          {info && <Alert severity="info">{info}</Alert>}
          <TextField label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          <TextField label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          <Button variant="contained" type="submit">Sign up</Button>
        </Box>
      ) : (
        <Box component="form" onSubmit={verify} mt={8} display="grid" gap={2}>
          <Typography variant="h4">Verify OTP</Typography>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField label="OTP" value={otp} onChange={e => setOtp(e.target.value)} inputProps={{ maxLength: 6 }} required />
          <Button variant="contained" type="submit">Verify</Button>
        </Box>
      )}
    </Container>
  );
}
