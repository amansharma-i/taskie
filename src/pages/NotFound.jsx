import { Box, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useDocumentHead } from '../hooks/useDocumentHead';

export default function NotFound() {
  useDocumentHead('Page not found', 'The requested page could not be found in Taskie.');
  const navigate = useNavigate();
  return (
    <Box sx={{ textAlign: 'center', py: 10 }}>
      <Typography className="mono tabular" sx={{ fontSize: 48, fontWeight: 500, color: 'var(--text-muted)', mb: 1 }}>
        404
      </Typography>
      <Typography variant="h5" sx={{ mb: 1 }}>
        Page not found
      </Typography>
      <Typography sx={{ fontSize: 14, color: 'var(--text-muted)', mb: 3 }}>
        The page you requested does not exist
      </Typography>
      <Button
        variant="outlined"
        startIcon={<ArrowLeft size={16} strokeWidth={1.5} />}
        onClick={() => navigate('/')}
      >
        Back to Overview
      </Button>
    </Box>
  );
}
