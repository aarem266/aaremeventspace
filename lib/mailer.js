const { Resend } = require('resend');

let resend = null;

function getResendClient() {
  if (resend) return resend;

  resend = new Resend(process.env.RESEND_API_KEY);
  return resend;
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
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM || !process.env.EMAIL_TO) {
    // Email delivery is optional: an enquiry is still stored when Resend has
    // not been configured yet.
    console.warn('[mailer] Resend not configured — skipping email notification.');
    return { sent: false, reason: 'not_configured' };
  }

  const client = getResendClient();
  const { data, error } = await client.emails.send({
    from: process.env.EMAIL_FROM,
    to: process.env.EMAIL_TO.split(',').map((address) => address.trim()).filter(Boolean),
    subject: 'New Event Enquiry — AAREM',
    text: buildEmailBody(enquiry),
  });

  if (error) {
    throw new Error(error.message || 'Resend failed to send the email.');
  }

  return { sent: true, id: data && data.id };
}

module.exports = { sendEnquiryEmail };
