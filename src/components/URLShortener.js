import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Card,
  CardContent,
  Typography,
  Grid,
  Alert,
  IconButton,
  Paper,
  Chip,
  Tooltip
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  ContentCopy as CopyIcon,
  Link as LinkIcon,
  Info as InfoIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import urlService from '../utils/urlService';
import logger from '../utils/logger';

const URLShortener = () => {
  const [urls, setUrls] = useState([
    { originalURL: '', validityMinutes: 30, customShortcode: '' }
  ]);
  const [results, setResults] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);

  // Add new URL field (max 5)
  const addUrlField = () => {
    if (urls.length < 5) {
      setUrls([...urls, { originalURL: '', validityMinutes: 30, customShortcode: '' }]);
      logger.info('Added new URL field');
    }
  };

  // Remove URL field
  const removeUrlField = (index) => {
    if (urls.length > 1) {
      const newUrls = urls.filter((_, i) => i !== index);
      setUrls(newUrls);
      logger.info('Removed URL field');
    }
  };

  // Update URL field
  const updateUrlField = (index, field, value) => {
    const newUrls = [...urls];
    newUrls[index][field] = value;
    setUrls(newUrls);
    
    // Clear error when user starts typing
    if (errors[index] && errors[index][field]) {
      const newErrors = { ...errors };
      delete newErrors[index][field];
      setErrors(newErrors);
    }
  };

  // Simple validation
  const validateUrl = (urlData) => {
    const errors = {};
    
    if (!urlData.originalURL.trim()) {
      errors.originalURL = 'Please enter a URL to shorten';
    } else if (!urlService.validateURL(urlData.originalURL)) {
      errors.originalURL = 'Please enter a valid URL starting with http:// or https://';
    }

    if (urlData.validityMinutes && (isNaN(urlData.validityMinutes) || urlData.validityMinutes < 1)) {
      errors.validityMinutes = 'Please enter a positive number of minutes';
    }

    if (urlData.customShortcode && !urlService.validateShortcode(urlData.customShortcode)) {
      errors.customShortcode = 'Shortcode must be 3-10 characters (letters and numbers only)';
    }

    return errors;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setResults([]);

    logger.info('Starting URL shortening process');

    const newErrors = {};
    const newResults = [];

    // Validate all URLs
    urls.forEach((urlData, index) => {
      const urlErrors = validateUrl(urlData);
      if (Object.keys(urlErrors).length > 0) {
        newErrors[index] = urlErrors;
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      logger.warn('Validation errors found');
      return;
    }

    // Process each URL
    for (let i = 0; i < urls.length; i++) {
      const urlData = urls[i];
      try {
        const result = urlService.createShortenedURL(
          urlData.originalURL,
          parseInt(urlData.validityMinutes) || 30,
          urlData.customShortcode || null
        );
        newResults.push(result);
        logger.info('URL shortened successfully');
      } catch (error) {
        newErrors[i] = { general: error.message };
        logger.error('Failed to shorten URL');
      }
    }

    setResults(newResults);
    setErrors(newErrors);
    setLoading(false);
  };

  // Copy to clipboard with feedback
  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
    logger.info('Copied to clipboard');
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ mb: 2 }}>
        <LinkIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
        URL Shortener
      </Typography>
      
      <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 4 }}>
        Transform long URLs into short, shareable links in seconds! 🚀
      </Typography>

      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Create Your Shortened URLs
          </Typography>
          <Chip 
            icon={<InfoIcon />} 
            label={`${urls.length}/5 URLs`} 
            color="primary" 
            variant="outlined"
          />
        </Box>
        
        <form onSubmit={handleSubmit}>
          {urls.map((urlData, index) => (
            <Card key={index} sx={{ 
              mb: 2, 
              border: errors[index] ? '1px solid #f44336' : '1px solid #e0e0e0',
              transition: 'all 0.3s ease'
            }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="subtitle1" color="primary" sx={{ fontWeight: 600 }}>
                    URL #{index + 1}
                  </Typography>
                  {urls.length > 1 && (
                    <Tooltip title="Remove this URL">
                      <IconButton 
                        onClick={() => removeUrlField(index)}
                        color="error"
                        size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>

                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Original URL"
                      placeholder="https://example.com/very-long-url-that-needs-shortening"
                      value={urlData.originalURL}
                      onChange={(e) => updateUrlField(index, 'originalURL', e.target.value)}
                      error={!!errors[index]?.originalURL}
                      helperText={errors[index]?.originalURL || "Enter the long URL you want to shorten"}
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="How long should it work?"
                      type="number"
                      value={urlData.validityMinutes}
                      onChange={(e) => updateUrlField(index, 'validityMinutes', e.target.value)}
                      error={!!errors[index]?.validityMinutes}
                      helperText={errors[index]?.validityMinutes || "Default: 30 minutes"}
                      inputProps={{ min: 1 }}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Custom shortcode (optional)"
                      placeholder="mycool123"
                      value={urlData.customShortcode}
                      onChange={(e) => updateUrlField(index, 'customShortcode', e.target.value)}
                      error={!!errors[index]?.customShortcode}
                      helperText={errors[index]?.customShortcode || "Create your own short code (3-10 characters)"}
                    />
                  </Grid>
                </Grid>

                {errors[index]?.general && (
                  <Alert severity="error" sx={{ mt: 2 }}>
                    {errors[index].general}
                  </Alert>
                )}
              </CardContent>
            </Card>
          ))}

          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 3 }}>
            {urls.length < 5 && (
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={addUrlField}
              >
                Add Another URL
              </Button>
            )}
            
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              sx={{ minWidth: 150 }}
            >
              {loading ? 'Creating Your Links...' : 'Shorten URLs'}
            </Button>
          </Box>
        </form>
      </Paper>

      {/* Results Section */}
      {results.length > 0 && (
        <Paper elevation={3} sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <CheckCircleIcon sx={{ color: 'success.main', mr: 1 }} />
            <Typography variant="h6">
              Your Shortened URLs Are Ready! 🎉
            </Typography>
          </Box>
          
          {results.map((result, index) => (
            <Card key={result.id} sx={{ 
              mb: 2, 
              border: '1px solid #4caf50',
              backgroundColor: '#f8fff8'
            }}>
              <CardContent>
                <Typography variant="subtitle1" color="primary" gutterBottom sx={{ fontWeight: 600 }}>
                  Result #{index + 1}
                </Typography>

                <Typography variant="body2" color="text.secondary" gutterBottom>
                  <strong>Original URL:</strong>
                </Typography>
                <Typography variant="body1" sx={{ wordBreak: 'break-all', mb: 2, fontStyle: 'italic' }}>
                  {result.originalURL}
                </Typography>

                <Typography variant="body2" color="text.secondary" gutterBottom>
                  <strong>Your Shortened URL:</strong>
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Typography 
                    variant="body1" 
                    sx={{ 
                      wordBreak: 'break-all', 
                      fontFamily: 'monospace',
                      backgroundColor: '#f0f8ff',
                      p: 1,
                      borderRadius: 1,
                      flex: 1,
                      border: '1px solid #e3f2fd'
                    }}
                  >
                    {`${window.location.origin}/${result.shortcode}`}
                  </Typography>
                  <Tooltip title={copiedIndex === index ? "Copied!" : "Copy to clipboard"}>
                    <IconButton 
                      onClick={() => copyToClipboard(`${window.location.origin}/${result.shortcode}`, index)}
                      size="small"
                      color={copiedIndex === index ? "success" : "primary"}
                    >
                      <CopyIcon />
                    </IconButton>
                  </Tooltip>
                </Box>

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Created:</strong> {formatDate(result.creationTime)}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Expires:</strong> {formatDate(result.expiryTime)}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ))}
          
          <Alert severity="info" sx={{ mt: 2 }}>
            <Typography variant="body2">
              💡 <strong>Tip:</strong> Share these shortened URLs with others! Each click will be tracked in the Statistics page.
            </Typography>
          </Alert>
        </Paper>
      )}
    </Box>
  );
};

export default URLShortener;
