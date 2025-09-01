import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Collapse,
  Alert,
  Tooltip
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Link as LinkIcon,
  TrendingUp as TrendingUpIcon,
  AccessTime as AccessTimeIcon,
  Visibility as VisibilityIcon
} from '@mui/icons-material';
import urlService from '../utils/urlService';
import logger from '../utils/logger';

const Statistics = () => {
  const [urls, setUrls] = useState([]);
  const [expandedRows, setExpandedRows] = useState(new Set());

  useEffect(() => {
    loadUrls();
    logger.info('Statistics page loaded');
  }, []);

  const loadUrls = () => {
    const allUrls = urlService.getAllShortenedURLs();
    setUrls(allUrls);
  };

  const toggleRow = (urlId) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(urlId)) {
      newExpanded.delete(urlId);
    } else {
      newExpanded.add(urlId);
    }
    setExpandedRows(newExpanded);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getTimeRemaining = (expiryTime) => {
    const now = new Date();
    const expiry = new Date(expiryTime);
    const diff = expiry - now;
    
    if (diff <= 0) return 'Expired';
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days} days`;
    if (hours > 0) return `${hours} hours`;
    return `${minutes} minutes`;
  };

  const getStatusColor = (url) => {
    if (!url.isActive) return 'error';
    if (new Date() > new Date(url.expiryTime)) return 'error';
    return 'success';
  };

  const getStatusText = (url) => {
    if (!url.isActive) return 'Inactive';
    if (new Date() > new Date(url.expiryTime)) return 'Expired';
    return 'Active';
  };

  const getTotalClicks = () => {
    return urls.reduce((total, url) => total + url.clicks.length, 0);
  };

  const getActiveUrls = () => {
    return urls.filter(url => url.isActive && new Date() <= new Date(url.expiryTime)).length;
  };

  if (urls.length === 0) {
    return (
      <Box sx={{ maxWidth: 800, mx: 'auto', p: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ mb: 2 }}>
          <TrendingUpIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          URL Analytics
        </Typography>
        
        <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 4 }}>
          Track your shortened URLs and see how they perform! 📊
        </Typography>
        
        <Alert severity="info" sx={{ textAlign: 'center' }}>
          <Typography variant="body1" sx={{ mb: 1 }}>
            <strong>No URLs found yet!</strong>
          </Typography>
          <Typography variant="body2">
            Create some shortened URLs first to see your analytics here. 
            Every click and interaction will be tracked automatically! 🎯
          </Typography>
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ mb: 2 }}>
        <TrendingUpIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
        URL Analytics
      </Typography>
      
      <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 4 }}>
        See how your shortened URLs are performing! 📈
      </Typography>

      {/* Summary Cards */}
      <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
        <Card sx={{ flex: 1, minWidth: 200 }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <LinkIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
            <Typography variant="h4" color="primary">
              {urls.length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total URLs Created
            </Typography>
          </CardContent>
        </Card>
        
        <Card sx={{ flex: 1, minWidth: 200 }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <VisibilityIcon sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
            <Typography variant="h4" color="success.main">
              {getTotalClicks()}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total Clicks
            </Typography>
          </CardContent>
        </Card>
        
        <Card sx={{ flex: 1, minWidth: 200 }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <AccessTimeIcon sx={{ fontSize: 40, color: 'info.main', mb: 1 }} />
            <Typography variant="h4" color="info.main">
              {getActiveUrls()}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Active URLs
            </Typography>
          </CardContent>
        </Card>
      </Box>

      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" sx={{ flexGrow: 1 }}>
              Your URL Performance
            </Typography>
            <Chip 
              label={`${urls.length} URLs`} 
              color="primary" 
              variant="outlined"
            />
          </Box>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Short Code</strong></TableCell>
                  <TableCell><strong>Original URL</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell><strong>Clicks</strong></TableCell>
                  <TableCell><strong>Created</strong></TableCell>
                  <TableCell><strong>Expires</strong></TableCell>
                  <TableCell><strong>Details</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {urls.map((url) => (
                  <React.Fragment key={url.id}>
                    <TableRow>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                          {url.shortcode}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ wordBreak: 'break-all', maxWidth: 300 }}>
                          {url.originalURL}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={getStatusText(url)} 
                          color={getStatusColor(url)} 
                          size="small" 
                        />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {url.clicks.length}
                          </Typography>
                          {url.clicks.length > 0 && (
                            <Typography variant="caption" color="text.secondary">
                              clicks
                            </Typography>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {formatDate(url.creationTime)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {formatDate(url.expiryTime)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {getTimeRemaining(url.expiryTime)} left
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Tooltip title={expandedRows.has(url.id) ? "Hide details" : "View click details"}>
                          <IconButton 
                            onClick={() => toggleRow(url.id)}
                            size="small"
                          >
                            {expandedRows.has(url.id) ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                    
                    <TableRow>
                      <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={7}>
                        <Collapse in={expandedRows.has(url.id)} timeout="auto" unmountOnExit>
                          <Box sx={{ margin: 1, p: 2, backgroundColor: '#f8f9fa', borderRadius: 1 }}>
                            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <VisibilityIcon color="primary" />
                              Click Details
                            </Typography>
                            
                            {url.clicks.length === 0 ? (
                              <Alert severity="info">
                                <Typography variant="body2">
                                  No clicks recorded yet. Share your shortened URL to start tracking clicks! 📤
                                </Typography>
                              </Alert>
                            ) : (
                              <Table size="small">
                                <TableHead>
                                  <TableRow>
                                    <TableCell><strong>Time</strong></TableCell>
                                    <TableCell><strong>Source</strong></TableCell>
                                    <TableCell><strong>Browser Info</strong></TableCell>
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  {url.clicks.map((click, index) => (
                                    <TableRow key={index}>
                                      <TableCell>{formatDate(click.timestamp)}</TableCell>
                                      <TableCell>
                                        <Chip label={click.source} size="small" variant="outlined" />
                                      </TableCell>
                                      <TableCell>
                                        <Typography variant="body2" sx={{ wordBreak: 'break-all', maxWidth: 300 }}>
                                          {click.userAgent}
                                        </Typography>
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            )}
                          </Box>
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
      
      <Alert severity="info" sx={{ mt: 3 }}>
        <Typography variant="body2">
          💡 <strong>Pro Tip:</strong> The more you share your shortened URLs, the more data you'll see here! 
          Each click is automatically tracked with timestamp and browser information.
        </Typography>
      </Alert>
    </Box>
  );
};

export default Statistics;
