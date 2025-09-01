import { v4 as uuidv4 } from 'uuid';
import logger from './logger';

class URLService {
  constructor() {
    this.shortenedUrls = this.loadFromStorage();
    this.usedShortcodes = new Set();
    
    // Add existing shortcodes to the set
    this.shortenedUrls.forEach(url => {
      this.usedShortcodes.add(url.shortcode);
    });
    
    logger.info('URL Service started');
  }

  // Generate a random shortcode
  generateShortcode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let shortcode;
    
    do {
      shortcode = '';
      for (let i = 0; i < 6; i++) {
        shortcode += chars.charAt(Math.floor(Math.random() * chars.length));
      }
    } while (this.usedShortcodes.has(shortcode));
    
    return shortcode;
  }

  // Check if URL is valid
  validateURL(url) {
    try {
      const urlObj = new URL(url);
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch {
      return false;
    }
  }

  // Check if shortcode is valid
  validateShortcode(shortcode) {
    const shortcodeRegex = /^[a-zA-Z0-9]{3,10}$/;
    return shortcodeRegex.test(shortcode);
  }

  // Create a shortened URL
  createShortenedURL(originalURL, validityMinutes = 30, customShortcode = null) {
    logger.info('Creating shortened URL');

    // Check if URL is valid
    if (!this.validateURL(originalURL)) {
      throw new Error('Please enter a valid HTTP or HTTPS URL.');
    }

    // Check custom shortcode if provided
    if (customShortcode) {
      if (!this.validateShortcode(customShortcode)) {
        throw new Error('Custom shortcode must be 3-10 characters (letters and numbers only).');
      }
      
      if (this.usedShortcodes.has(customShortcode)) {
        throw new Error('This shortcode is already in use. Please choose a different one.');
      }
    }

    // Generate shortcode
    const shortcode = customShortcode || this.generateShortcode();
    
    // Calculate times
    const now = new Date();
    const expiryTime = new Date(now.getTime() + validityMinutes * 60000);

    // Create URL object
    const shortenedURL = {
      id: uuidv4(),
      originalURL,
      shortcode,
      creationTime: now.toISOString(),
      expiryTime: expiryTime.toISOString(),
      validityMinutes,
      clicks: [],
      isActive: true
    };

    // Save to storage
    this.shortenedUrls.push(shortenedURL);
    this.usedShortcodes.add(shortcode);
    this.saveToStorage();

    logger.info('URL shortened successfully');
    return shortenedURL;
  }

  // Get URL by shortcode
  getShortenedURL(shortcode) {
    const url = this.shortenedUrls.find(u => u.shortcode === shortcode && u.isActive);
    
    if (!url) {
      logger.warn('URL not found or expired');
      return null;
    }

    // Check if expired
    if (new Date() > new Date(url.expiryTime)) {
      url.isActive = false;
      this.saveToStorage();
      logger.warn('URL has expired');
      return null;
    }

    return url;
  }

  // Record a click
  recordClick(shortcode, source = 'direct') {
    const url = this.getShortenedURL(shortcode);
    
    if (!url) {
      return false;
    }

    const clickData = {
      timestamp: new Date().toISOString(),
      source,
      location: 'Unknown',
      userAgent: navigator.userAgent
    };

    url.clicks.push(clickData);
    this.saveToStorage();
    
    logger.info('Click recorded');
    return true;
  }

  // Get all URLs
  getAllShortenedURLs() {
    // Remove expired URLs
    this.shortenedUrls = this.shortenedUrls.filter(url => {
      if (new Date() > new Date(url.expiryTime)) {
        url.isActive = false;
        this.usedShortcodes.delete(url.shortcode);
        return false;
      }
      return true;
    });
    
    this.saveToStorage();
    return this.shortenedUrls;
  }

  // Get click statistics
  getClickStats(shortcode) {
    const url = this.getShortenedURL(shortcode);
    return url ? url.clicks : [];
  }

  // Save to localStorage
  saveToStorage() {
    try {
      localStorage.setItem('shortenedUrls', JSON.stringify(this.shortenedUrls));
    } catch (error) {
      logger.error('Failed to save to storage');
    }
  }

  // Load from localStorage
  loadFromStorage() {
    try {
      const data = localStorage.getItem('shortenedUrls');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      logger.error('Failed to load from storage');
      return [];
    }
  }
}

// Create and export a single instance
const urlService = new URLService();
export default urlService;
