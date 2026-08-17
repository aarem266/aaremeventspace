const configuredApiUrl = window.__AAREM_API_URL__ || window.AAREM_API_URL;

window.AAREM_API_URL = configuredApiUrl || (
  window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:3000'
    : 'http://localhost:3000'
);
