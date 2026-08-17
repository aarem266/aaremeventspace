function getApiBaseUrl(env = process.env) {
  const configured = env.API_BASE_URL || env.NEXT_PUBLIC_API_BASE_URL;
  if (configured && configured.trim()) return configured.trim();
  return 'http://localhost:3000';
}

module.exports = { getApiBaseUrl };
