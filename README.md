# URL Shortener Web Application 

A friendly, user-centered React URL shortener application that makes shortening URLs a delightful experience!

# **What This App Does**

- **Shorten URLs**: Turn long, unwieldy URLs into short, shareable links in seconds
- **Track Performance**: See how your shortened URLs perform with detailed analytics
- **Smart Expiry**: URLs automatically expire after your chosen time (default: 30 minutes)
- **Custom Codes**: Create memorable short codes that are easy to remember
- **Beautiful Analytics**: View your URL performance with an intuitive dashboard

## **Quick Start**

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the app:**
   ```bash
   npm start
   ```

3. **Open your browser:**
   Go to `http://localhost:3000`

## **Simple & Clean Code Structure**

```
src/
├── App.js                 # Main app with humanized theme
├── components/
│   ├── Navigation.js      # Friendly navigation bar
│   ├── URLShortener.js    # Intuitive URL creation form
│   ├── Statistics.js      # Beautiful analytics dashboard
│   └── RedirectHandler.js # Smooth redirect experience
└── utils/
    ├── logger.js          # Custom logging (no console.log)
    └── urlService.js      # Clean business logic
