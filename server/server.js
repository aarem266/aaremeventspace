require('dotenv').config();
const path = require('path');
const express = require('express');
const enquiryHandler = require('../lib/enquiryHandler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '32kb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

app.all('/api/enquiry', enquiryHandler);

// Temporary endpoint to check MongoDB connectivity
const testDbHandler = require('../lib/testDbHandler');
app.get('/api/test-db', testDbHandler);

// Debug endpoint to inspect runtime env (no secrets leaked)
const debugHandler = require('../lib/debugHandler');
app.get('/api/debug', debugHandler);

app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`AAREM website running locally at http://localhost:${PORT}`);
});
