class Logger {
  constructor() {
    this.logs = [];
    this.isDevelopment = process.env.NODE_ENV === 'development';
  }

  // Main logging function
  log(level, message) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      userAgent: navigator.userAgent,
      url: window.location.href
    };

    this.logs.push(logEntry);

    // Show in console during development
    if (this.isDevelopment) {
      const consoleMethod = level === 'error' ? 'error' : 
                           level === 'warn' ? 'warn' : 'log';
      console[consoleMethod](`[${level.toUpperCase()}] ${message}`);
    }

    // Save to localStorage
    this.saveLogs();
  }

  // Log info messages
  info(message) {
    this.log('info', message);
  }

  // Log warning messages
  warn(message) {
    this.log('warn', message);
  }

  // Log error messages
  error(message) {
    this.log('error', message);
  }

  // Log debug messages
  debug(message) {
    this.log('debug', message);
  }

  // Save logs to localStorage
  saveLogs() {
    try {
      // Keep only the last 100 logs
      const recentLogs = this.logs.slice(-100);
      localStorage.setItem('urlShortenerLogs', JSON.stringify(recentLogs));
    } catch (error) {
      // If localStorage fails, we can't do much about it
    }
  }

  // Get all logs
  getLogs() {
    return this.logs;
  }

  // Clear all logs
  clearLogs() {
    this.logs = [];
    localStorage.removeItem('urlShortenerLogs');
  }

  // Load logs from localStorage
  loadLogs() {
    try {
      const savedLogs = localStorage.getItem('urlShortenerLogs');
      if (savedLogs) {
        this.logs = JSON.parse(savedLogs);
      }
    } catch (error) {
      this.error('Failed to load logs');
    }
  }
}

// Create a single logger instance
const logger = new Logger();
logger.loadLogs();

export default logger;
