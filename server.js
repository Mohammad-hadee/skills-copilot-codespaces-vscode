const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic rate limiting (very lightweight)
const rateLimiters = new Map();
app.use((req, res, next) => {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const max = 60; // 60 req/min/IP
  const ip = req.ip;
  const rec = rateLimiters.get(ip) || [];
  const filtered = rec.filter((t) => now - t < windowMs);
  filtered.push(now);
  rateLimiters.set(ip, filtered);
  if (filtered.length > max) return res.status(429).json({ error: 'Too many requests. Please try again later.' });
  next();
});

// Serve static files (index.html, css, js, images)
app.use(express.static(__dirname));

app.post('/api/contact', (req, res) => {
  const { name, email, message, company } = req.body || {};

  // Honeypot check
  if (company && company.trim().length > 0) {
    return res.status(200).json({ ok: true, message: 'Thank you!' });
  }

  // Simple validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!name || name.trim().length < 2) {
    return res.status(400).json({ error: 'Please provide your name (min 2 characters).' });
  }
  if (!email || !emailRegex.test(String(email).trim())) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  if (!message || message.trim().length < 10) {
    return res.status(400).json({ error: 'Please provide a message (min 10 characters).' });
  }

  // For demo: log to server (could be emailed or stored)
  console.log('Contact form submission:', { name, email, message });

  return res.json({ ok: true });
});

// Fallback to index.html for direct visits
app.get('*', (req, res) => {
  res.sendFile(require('path').join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});