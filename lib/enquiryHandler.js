const connectDB = require('./db');
const Enquiry = require('./Enquiry');
const { validateEnquiry } = require('./validateEnquiry');
const { rateLimit } = require('./rateLimit');
const { sendEnquiryEmail } = require('./mailer');

const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGIN || '*').split(',').map((s) => s.trim());

function setCors(req, res) {
  const origin = req.headers.origin;
  if (ALLOWED_ORIGINS.includes('*') || (origin && ALLOWED_ORIGINS.includes(origin))) {
    res.setHeader('Access-Control-Allow-Origin', origin || '*');
  }
  // Allow common methods and headers required by the frontend and admin page
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-ADMIN-KEY, Authorization');
  // Optional: allow credentials (cookies) if needed in future
  // res.setHeader('Access-Control-Allow-Credentials', 'true');
}

async function enquiryHandler(req, res) {
  setCors(req, res);

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  // --- Basic spam protection (PRD §28) ---
  const { allowed } = rateLimit(req);
  if (!allowed) {
    res.status(429).json({ error: 'Too many enquiries submitted. Please try again later.' });
    return;
  }

  // Honeypot field: a hidden form field real users never fill in.
  // If the frontend adds a field named "website" and it's non-empty, treat as spam.
  if (req.body && req.body.website) {
    res.status(200).json({ message: 'Thank you for reaching out to AAREM.' }); // silently accept, don't process
    return;
  }

  // --- Validation + sanitization (PRD §22, §27) ---
  const { valid, errors, data } = validateEnquiry(req.body || {});
  if (!valid) {
    res.status(400).json({ error: 'Please check the highlighted fields.', fields: errors });
    return;
  }

  try {
    await connectDB();
    const saved = await Enquiry.create(data);

    let emailResult = { sent: false };
    try {
      emailResult = await sendEnquiryEmail(data);
    } catch (emailErr) {
      // Don't fail the whole request just because email delivery failed —
      // the enquiry is safely stored in MongoDB either way (PRD §21).
      console.error('[enquiryHandler] Email send failed:', emailErr.message);
    }

    res.status(201).json({
      message: "Thank you for reaching out to AAREM. We've received your enquiry and our team will get in touch with you shortly.",
      id: saved._id,
      emailSent: emailResult.sent,
    });
  } catch (err) {
    console.error('[enquiryHandler] Error:', err.message);
    res.status(500).json({ error: 'Something went wrong on our end. Please try again shortly.' });
  }
}

module.exports = enquiryHandler;
