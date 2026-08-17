module.exports = function debugHandler(req, res) {
  try {
    const hasMongo = !!process.env.MONGODB_URI;
    const allowed = process.env.ALLOWED_ORIGIN || null;
    res.json({ ok: true, hasMongoUri: hasMongo, allowedOrigin: allowed });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
};