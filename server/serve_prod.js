const express = require('express');
const path = require('path');
const http = require('http');

const app = express();
const PORT = 5173;

// Serve static files
app.use(express.static(path.join(__dirname, '..', 'client', 'dist')));

// Proxy /api and /uploads to backend
app.use('/uploads', (req, res) => {
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: req.originalUrl,
    method: req.method,
    headers: { ...req.headers, host: 'localhost:5000' }
  };
  const proxy = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });
  req.pipe(proxy);
});

// Proxy /api to backend
app.use('/api', (req, res) => {
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: req.originalUrl,
    method: req.method,
    headers: { ...req.headers, host: 'localhost:5000' }
  };
  const proxy = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });
  req.pipe(proxy);
});

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'client', 'dist', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log('Serving production build on http://localhost:' + PORT);
  console.log('API proxied to http://localhost:5000');
});
