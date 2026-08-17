const connectDB = require('./db');
const Enquiry = require('./Enquiry');

async function adminHandler(req, res) {
  const providedKey = req.headers['x-admin-key'];

  if (!process.env.ADMIN_KEY) {
    res.status(403).json({ error: 'ADMIN_KEY not configured on server. Set ADMIN_KEY in env to enable admin endpoints.' });
    return;
  }

  if (!providedKey || providedKey !== process.env.ADMIN_KEY) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    await connectDB();
    const limit = Math.min(200, parseInt(req.query.limit, 10) || 50);
    const docs = await Enquiry.find().sort({ createdAt: -1 }).limit(limit).select('-sourceIp -__v').lean();
    res.json({ ok: true, enquiries: docs });
  } catch (err) {
    console.error('[adminHandler] Error:', err && err.stack ? err.stack : err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = adminHandler;
