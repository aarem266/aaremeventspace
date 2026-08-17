const test = require('node:test');
const assert = require('node:assert/strict');

const { getApiBaseUrl } = require('../lib/apiConfig');

test('uses configured API base URL when provided', () => {
  assert.equal(
    getApiBaseUrl({ API_BASE_URL: 'https://api.example.com' }),
    'https://api.example.com'
  );
});

test('falls back to localhost for local development', () => {
  assert.equal(getApiBaseUrl({}), 'http://localhost:3000');
});
