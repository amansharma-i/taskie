import React from 'react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider as MuiThemeProvider, createTheme, CssBaseline } from '@mui/material';
import App from './App';
import ErrorBoundary from './components/common/ErrorBoundary';
import './index.css';

const getMuiTheme = (dark) =>
  createTheme({
    palette: {
      mode: dark ? 'dark' : 'light',
      primary: { main: dark ? '#e8623d' : '#d94e28' },
      error: { main: dark ? '#e5484d' : '#dc2626' },
      success: { main: dark ? '#4cc38a' : '#16a34a' },
      warning: { main: dark ? '#d99b26' : '#b45309' },
      divider: dark ? 'rgba(239, 233, 222, 0.08)' : 'rgba(31, 27, 22, 0.08)',
      background: dark
        ? { default: '#161513', paper: '#1c1a18' }
        : { default: '#f7f4ee', paper: '#fdfbf7' },
      text: dark
        ? { primary: '#efe9de', secondary: '#aaa398', disabled: '#8a847a' }
        : { primary: '#1f1b16', secondary: '#5e554a', disabled: '#7b7266' },
    },
    typography: {
      fontFamily: '"Instrument Sans", -apple-system, BlinkMacSystemFont, sans-serif',
      h4: { fontWeight: 500, fontSize: '1.75rem', lineHeight: 1.15, letterSpacing: '-0.02em' },
      h5: { fontWeight: 500, fontSize: '1.375rem', lineHeight: 1.2, letterSpacing: '-0.015em' },
      h6: { fontWeight: 500, fontSize: '1.05rem', lineHeight: 1.3 },
      subtitle1: { fontWeight: 500 },
      subtitle2: { fontWeight: 500 },
      button: { textTransform: 'none', fontWeight: 500 },
    },
    shape: { borderRadius: 8 },
    shadows: [
      'none',
      dark ? '0 1px 2px rgba(0,0,0,0.24)' : '0 1px 2px rgba(31,27,22,0.05)',
      dark ? '0 8px 24px rgba(0,0,0,0.36)' : '0 8px 24px rgba(31,27,22,0.06)',
      ...Array(22).fill('none'),
    ],
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            padding: '8px 16px',
            fontSize: '0.875rem',
            transition:
              'background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms cubic-bezier(0.22, 1, 0.36, 1), transform 120ms cubic-bezier(0.22, 1, 0.36, 1)',
            '&:active': { transform: 'scale(0.98)' },
          },
          contained: {
            boxShadow: 'none',
            '&:hover': { boxShadow: 'none' },
          },
          outlined: {
            borderColor: dark ? 'rgba(239, 233, 222, 0.14)' : 'rgba(31, 27, 22, 0.14)',
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            boxShadow: dark ? 'none' : '0 1px 2px rgba(31,27,22,0.04)',
            border: dark ? '1px solid rgba(239, 233, 222, 0.08)' : '1px solid rgba(31, 27, 22, 0.08)',
            backgroundImage: 'none',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { borderRadius: 6, fontWeight: 500, fontSize: '0.75rem' },
        },
      },
    },
  });

function Root() {
  const [dark, setDark] = React.useState(() => {
    const saved = localStorage.getItem('taskie-theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  React.useEffect(() => {
    localStorage.setItem('taskie-theme', dark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }, [dark]);

  const theme = React.useMemo(() => getMuiTheme(dark), [dark]);

  return (
    <MuiThemeProvider theme={theme}>
      <CssBaseline />
      <ErrorBoundary>
        <BrowserRouter>
          <App dark={dark} setDark={setDark} />
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                borderRadius: 8,
                padding: '10px 14px',
                fontSize: '13px',
                fontWeight: 500,
                background: dark ? '#262421' : '#fdfbf7',
                color: dark ? '#efe9de' : '#1f1b16',
                border: dark
                  ? '1px solid rgba(239, 233, 222, 0.1)'
                  : '1px solid rgba(31, 27, 22, 0.1)',
                boxShadow: dark
                  ? '0 8px 24px rgba(0,0,0,0.4)'
                  : '0 8px 24px rgba(31,27,22,0.08)',
              },
            }}
          />
        </BrowserRouter>
      </ErrorBoundary>
    </MuiThemeProvider>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>
);
