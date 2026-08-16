const mongoose = require('mongoose');

const EnquirySchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 25 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    eventType: { type: String, required: true, trim: true, maxlength: 80 },
    eventDate: { type: String, required: true, trim: true, maxlength: 40 },
    eventLocation: { type: String, required: true, trim: true, maxlength: 160 },
    guestCount: { type: Number, required: true, min: 1, max: 100000 },
    services: { type: [String], default: [] },
    message: { type: String, trim: true, maxlength: 2000, default: '' },
    submissionDate: { type: Date, default: Date.now },
    // Basic anti-abuse metadata — never sensitive/payment info per PRD §21.
    sourceIp: { type: String, select: false },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Enquiry || mongoose.model('Enquiry', EnquirySchema);
