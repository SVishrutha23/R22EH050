import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Tooltip
} from '@mui/material';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { 
  Link as LinkIcon,
  TrendingUp as TrendingUpIcon,
  Home as HomeIcon
} from '@mui/icons-material';
import logger from '../utils/logger';

const Navigation = () => {
  const location = useLocation();

  const handleNavClick = (page) => {
    logger.info(`Navigated to ${page}`);
  };

  return (
    <AppBar position="static" elevation={2}>
      <Toolbar>
        <LinkIcon sx={{ mr: 1, fontSize: 28 }} />
        <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 600 }}>
          URL Shortener
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Create shortened URLs">
            <Button 
              color="inherit" 
              component={RouterLink} 
              to="/"
              onClick={() => handleNavClick('home')}
              startIcon={<HomeIcon />}
              sx={{ 
                backgroundColor: location.pathname === '/' ? 'rgba(255,255,255,0.15)' : 'transparent',
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.1)'
                }
              }}
            >
              Create URLs
            </Button>
          </Tooltip>
          
          <Tooltip title="View analytics and statistics">
            <Button 
              color="inherit" 
              component={RouterLink} 
              to="/statistics"
              onClick={() => handleNavClick('statistics')}
              startIcon={<TrendingUpIcon />}
              sx={{ 
                backgroundColor: location.pathname === '/statistics' ? 'rgba(255,255,255,0.15)' : 'transparent',
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.1)'
                }
              }}
            >
              Analytics
            </Button>
          </Tooltip>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navigation;
