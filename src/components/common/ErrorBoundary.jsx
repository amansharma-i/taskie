import React from 'react';
import { Box, Card, Typography, Button } from '@mui/material';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[Taskie ErrorBoundary]', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <Box
          sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: 3,
            bgcolor: 'var(--bg-page)',
          }}
        >
          <Card elevation={0} sx={{ maxWidth: 460, width: '100%', p: 4, textAlign: 'center' }}>
            <AlertTriangle size={28} strokeWidth={1.5} color="var(--negative)" />
            <Typography variant="h5" sx={{ mt: 2, mb: 1 }}>
              Something went wrong
            </Typography>
            <Typography sx={{ fontSize: 14, color: 'var(--text-secondary)', mb: 3 }}>
              {this.state.error?.message || 'An unexpected error occurred while rendering Taskie.'}
            </Typography>
            <Button
              variant="contained"
              startIcon={<RotateCcw size={15} strokeWidth={1.5} />}
              onClick={this.handleReset}
              sx={{ bgcolor: 'var(--accent)', color: '#fdfbf7', '&:hover': { bgcolor: 'var(--accent-hover)' } }}
            >
              Reload workspace
            </Button>
          </Card>
        </Box>
      );
    }

    return this.props.children;
  }
}
