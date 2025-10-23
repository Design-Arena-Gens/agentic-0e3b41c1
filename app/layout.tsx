import type { Metadata } from 'next';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import React from 'react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Stock Predictor',
  description: 'Demo trading and predictions',
};

const theme = createTheme({
  palette: { mode: 'light' },
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <header style={{ padding: 12, borderBottom: '1px solid #eee', display: 'flex', gap: 16 }}>
            <Link href="/">Home</Link>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/portfolio">Portfolio</Link>
            <Link href="/profile">Profile</Link>
            <Link href="/(auth)/login" style={{ marginLeft: 'auto' }}>Login</Link>
          </header>
          <main style={{ padding: 16 }}>{children}</main>
        </ThemeProvider>
      </body>
    </html>
  );
}
