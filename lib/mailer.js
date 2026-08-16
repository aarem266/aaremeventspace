const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  // Provider-agnostic SMTP transport. Works with Gmail Workspace, Zoho Mail,
  // SendGrid SMTP, Postmark SMTP, etc. — whichever AAREM's business email
  // setup uses (PRD §26 leaves the exact provider "to be finalized").
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.EMAIL_API_KEY,
    },
  });
  return transporter;
}

function buildEmailBody(enquiry) {
  return `New Event Enquiry — AAREM

Customer Details
Name: ${enquiry.fullName}
Phone: ${enquiry.phone}
Email: ${enquiry.email}

Event Details
Event Type: ${enquiry.eventType}
Date: ${enquiry.eventDate}
Location: ${enquiry.eventLocation}
Expected Guests: ${enquiry.guestCount}

Services Interested In:
${enquiry.services.length ? enquiry.services.join(', ') : 'Not specified'}

Additional Requirements:
${enquiry.message || 'None provided'}

Submitted: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
`;
}

async function sendEnquiryEmail(enquiry) {
  if (!process.env.SMTP_HOST || !process.env.EMAIL_API_KEY) {
    // Email isn't configured yet — this is expected until AAREM finalizes
    // their business email provider (PRD §26). We don't want a missing
    // email config to block storing the enquiry, so we log instead of throwing.
    console.warn('[mailer] SMTP not configured — skipping email notification.');
    return { sent: false, reason: 'not_configured' };
  }

  const mailer = getTransporter();
  await mailer.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to: process.env.EMAIL_TO,
    subject: 'New Event Enquiry — AAREM',
    text: buildEmailBody(enquiry),
  });
  return { sent: true };
}

module.exports = { sendEnquiryEmail };
