require('dotenv').config();
const path = require('path');
const express = require('express');
const compression = require('compression');
const enquiryHandler = require('../lib/enquiryHandler');

const app = express();
const PORT = process.env.PORT || 8080;
const publicDirectory = path.join(__dirname, '..', 'public');

app.use(compression());
app.use(express.json({ limit: '32kb' }));
app.use('/assets/optimized', express.static(path.join(publicDirectory, 'assets', 'optimized'), { maxAge: '7d' }));
app.use(express.static(publicDirectory));

app.all('/api/enquiry', enquiryHandler);

// Temporary endpoint to check MongoDB connectivity
const testDbHandler = require('../lib/testDbHandler');
app.get('/api/test-db', testDbHandler);

// Debug endpoint to inspect runtime env (no secrets leaked)
const debugHandler = require('../lib/debugHandler');
app.get('/api/debug', debugHandler);

// Admin endpoint (temporary) to list enquiries. Protected by X-ADMIN-KEY header matching process.env.ADMIN_KEY
const adminHandler = require('../lib/adminHandler');
app.get('/api/admin/enquiries', adminHandler);

app.get('/health', (req, res) => {
  res.status(200).json({ ok: true });
});

app.use((req, res) => {
  res.status(404).sendFile(path.join(publicDirectory, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`AAREM website running locally at http://localhost:${PORT}`);
});
