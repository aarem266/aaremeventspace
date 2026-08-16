const ALLOWED_SERVICES = [
  'Event Planning',
  'Decoration & Styling',
  'Catering',
  'Photography / Videography',
  'Venue Setup',
  'Guest Management',
  'Other',
];

function stripTags(str) {
  return String(str).replace(/<[^>]*>/g, '').trim();
}

function isEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

function isPhone(v) {
  return /^[+]?[\d\s()-]{7,15}$/.test(v);
}

/**
 * Validates and sanitizes a raw enquiry payload.
 * Returns { valid: boolean, errors: {field: message}, data: cleanObject }
 */
function validateEnquiry(body) {
  const errors = {};
  const data = {};

  const fullName = stripTags(body.fullName || '');
  if (fullName.length < 2 || fullName.length > 120) errors.fullName = 'Please enter your full name.';
  data.fullName = fullName;

  const phone = stripTags(body.phone || '');
  if (!isPhone(phone)) errors.phone = 'Please enter a valid phone number.';
  data.phone = phone;

  const email = stripTags(body.email || '').toLowerCase();
  if (!isEmail(email)) errors.email = 'Please enter a valid email address.';
  data.email = email;

  const eventType = stripTags(body.eventType || '');
  if (!eventType) errors.eventType = 'Please select an event type.';
  data.eventType = eventType;

  const eventDate = stripTags(body.eventDate || '');
  if (!eventDate) errors.eventDate = 'Please choose a preferred date.';
  data.eventDate = eventDate;

  const eventLocation = stripTags(body.eventLocation || '');
  if (eventLocation.length < 2) errors.eventLocation = 'Please tell us the event location.';
  data.eventLocation = eventLocation;

  const guestCount = Number(body.guestCount);
  if (!Number.isFinite(guestCount) || guestCount < 1) errors.guestCount = 'Please enter the expected number of guests.';
  data.guestCount = guestCount;

  const rawServices = Array.isArray(body.services) ? body.services : [];
  data.services = rawServices.filter((s) => ALLOWED_SERVICES.includes(s));

  data.message = stripTags(body.message || '').slice(0, 2000);

  return { valid: Object.keys(errors).length === 0, errors, data };
}

module.exports = { validateEnquiry, ALLOWED_SERVICES };
