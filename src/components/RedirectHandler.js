import React, { useEffect, useState } from 'react';
import {
  Box,
  CircularProgress,
  Typography,
  Alert,
  Paper,
  Button
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Home as HomeIcon,
  Link as LinkIcon
} from '@mui/icons-material';
import urlService from '../utils/urlService';
import logger from '../utils/logger';

const RedirectHandler = () => {
  const { shortcode } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading'); // loading, redirecting, error
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    handleRedirect();
  }, [shortcode]);

  const handleRedirect = async () => {
    try {
      logger.info('Processing redirect request');

      // Get the shortened URL
      const shortenedURL = urlService.getShortenedURL(shortcode);
      
      if (!shortenedURL) {
        setStatus('error');
        setErrorMessage('This shortened URL does not exist or has expired.');
        logger.warn('Redirect failed - URL not found or expired');
        return;
      }

      // Record the click
      urlService.recordClick(shortcode, 'direct');

      // Show redirecting message
      setStatus('redirecting');
      
      // Wait a moment then redirect
      setTimeout(() => {
        logger.info('Redirecting user');
        window.location.href = shortenedURL.originalURL;
      }, 2000);

    } catch (error) {
      setStatus('error');
      setErrorMessage('An error occurred while processing the redirect.');
      logger.error('Redirect error');
    }
  };

  const goHome = () => {
    navigate('/');
  };

  // Show loading state
  if (status === 'loading') {
    return (
      <Box sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        backgroundColor: '#f5f5f5'
      }}>
        <Paper elevation={3} sx={{ p: 4, maxWidth: 500, width: '100%', mx: 2, textAlign: 'center' }}>
          <CircularProgress size={60} sx={{ mb: 3, color: 'primary.main' }} />
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
            Processing Your Request...
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            Please wait while we redirect you to your destination.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            This usually takes just a moment! ⚡
          </Typography>
        </Paper>
      </Box>
    );
  }

  // Show redirecting state
  if (status === 'redirecting') {
    return (
      <Box sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        backgroundColor: '#f5f5f5'
      }}>
        <Paper elevation={3} sx={{ p: 4, maxWidth: 500, width: '100%', mx: 2, textAlign: 'center' }}>
          <CheckCircleIcon sx={{ fontSize: 60, color: 'success.main', mb: 3 }} />
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, color: 'success.main' }}>
            Redirecting You Now! 🚀
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            You will be redirected to your destination shortly.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            If you're not redirected automatically, please wait a moment...
          </Typography>
        </Paper>
      </Box>
    );
  }

  // Show error state
  return (
    <Box sx={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      backgroundColor: '#f5f5f5'
    }}>
      <Paper elevation={3} sx={{ p: 4, maxWidth: 500, width: '100%', mx: 2, textAlign: 'center' }}>
        <ErrorIcon sx={{ fontSize: 60, color: 'error.main', mb: 3 }} />
        
        <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, color: 'error.main' }}>
          Oops! Something went wrong 😕
        </Typography>
        
        <Alert severity="error" sx={{ mb: 3, textAlign: 'left' }}>
          <Typography variant="body1" sx={{ mb: 1 }}>
            <strong>Redirect Failed</strong>
          </Typography>
          <Typography variant="body2">
            {errorMessage}
          </Typography>
        </Alert>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          This could happen if:
        </Typography>
        
        <Box sx={{ textAlign: 'left', mb: 3 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            • The shortened URL has expired
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            • The URL was deleted or doesn't exist
          </Typography>
          <Typography variant="body2" color="text.secondary">
            • There was a temporary issue
          </Typography>
        </Box>
        
        <Button
          variant="contained"
          startIcon={<HomeIcon />}
          onClick={goHome}
          size="large"
          sx={{ mr: 2 }}
        >
          Go to Home
        </Button>
        
        <Button
          variant="outlined"
          startIcon={<LinkIcon />}
          onClick={() => window.location.reload()}
          size="large"
        >
          Try Again
        </Button>
      </Paper>
    </Box>
  );
};

export default RedirectHandler;
