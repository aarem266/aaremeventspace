const connectDB = require('./db');
const Enquiry = require('./Enquiry');

async function testDbHandler(req, res) {
  try {
    await connectDB();
    // Count documents as a simple health check
    const count = await Enquiry.countDocuments();
    res.json({ ok: true, message: 'MongoDB connection successful', enquiryCount: count });
  } catch (err) {
    console.error('[testDbHandler] Error:', err.message);
    // Temporary: return stack for debugging (remove after fix)
    res.status(500).json({ ok: false, message: 'MongoDB connection failed', error: err.message, stack: err.stack });
  }
}

module.exports = testDbHandler;