"use client";
import { Box, Button, Container, Typography, Avatar, Alert } from '@mui/material';
import axios from 'axios';
import { useEffect, useState } from 'react';

export default function ProfilePage() {
  const [me, setMe] = useState<any>(null);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const load = async () => {
    setError('');
    try {
      const res = await axios.get('/api/user/me');
      setMe(res.data);
    } catch (e: any) {
      setError(e.response?.data?.error || 'Failed to load profile');
    }
  };

  const onFile = async (file: File) => {
    setError(''); setInfo('');
    try {
      const sig = await axios.post('/api/cloudinary/sign');
      const form = new FormData();
      form.set('file', file);
      form.set('timestamp', String(sig.data.timestamp));
      form.set('api_key', sig.data.apiKey);
      form.set('signature', sig.data.signature);
      const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${sig.data.cloudName}/image/upload`, { method: 'POST', body: form });
      const uploaded = await uploadRes.json();
      await axios.post('/api/profile/photo', { url: uploaded.secure_url });
      setInfo('Photo updated');
      await load();
    } catch (e: any) {
      setError(e.response?.data?.error || 'Upload failed');
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <Container maxWidth="sm">
      <Typography variant="h5" gutterBottom>Profile</Typography>
      {error && <Alert severity="error">{error}</Alert>}
      {info && <Alert severity="success">{info}</Alert>}
      {me && (
        <Box display="flex" alignItems="center" gap={2}>
          <Avatar src={me.photoUrl} sx={{ width: 80, height: 80 }} />
          <Box>
            <Typography>{me.email}</Typography>
            <Typography>Verified: {String(me.verified)}</Typography>
          </Box>
        </Box>
      )}
      <Box mt={2}>
        <input type="file" accept="image/*" onChange={e => e.target.files && onFile(e.target.files[0])} />
      </Box>
    </Container>
  );
}
