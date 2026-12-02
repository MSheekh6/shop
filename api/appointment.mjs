import nodemailer from 'nodemailer';

const OWNER_EMAIL = 'londonwatchklub@gmail.com';
const ALLOWED_ORIGIN = 'https://londonwatchklub.com';

const requiredFields = [
  'appointment_type',
  'preferred_boutique',
  'preferred_date',
  'preferred_time',
  'first_name',
  'last_name',
  'email',
  'phone'
];

const fieldLimits = {
  appointment_type: 120,
  preferred_boutique: 120,
  preferred_date: 10,
  preferred_time: 30,
  first_name: 100,
  last_name: 100,
  email: 254,
  phone: 50,
  interest: 120,
  budget: 100,
  additional_notes: 3000
};

function readForm(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Please submit the appointment form again.' };
  }

  const values = {};
  for (const [field, maxLength] of Object.entries(fieldLimits)) {
    const rawValue = body[field];
    if (rawValue === undefined && !requiredFields.includes(field)) {
      values[field] = '';
      continue;
    }
    if (typeof rawValue !== 'string') {
      return { error: 'Please complete all required fields.' };
    }

    values[field] = rawValue.trim();
    if (values[field].length > maxLength) {
      return { error: 'One or more fields are too long. Please shorten them and try again.' };
    }
    if (requiredFields.includes(field) && !values[field]) {
      return { error: 'Please complete all required fields.' };
    }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    return { error: 'Please enter a valid email address.' };
  }

  const date = new Date(`${values.preferred_date}T00:00:00.000Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.preferred_date)
    || Number.isNaN(date.getTime())
    || date.toISOString().slice(0, 10) !== values.preferred_date) {
    return { error: 'Please choose a valid appointment date.' };
  }

  return { values };
}

export default async function handler(req, res) {
  const origin = req.headers?.origin;
  if (origin === ALLOWED_ORIGIN) {
    res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
    res.setHeader('Access-Control-Max-Age', '86400');
    res.setHeader('Vary', 'Origin');
  }

  if (req.method === 'OPTIONS') {
    if (origin !== ALLOWED_ORIGIN) {
      return res.status(403).end();
    }
    return res.status(204).end();
  }

  if (origin !== ALLOWED_ORIGIN) {
    return res.status(403).json({ error: 'Origin not allowed.' });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const gmailUser = process.env.GMAIL_USER;
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;
  if (!gmailUser || !gmailAppPassword) {
    console.error('Appointment email service is missing GMAIL_USER or GMAIL_APP_PASSWORD.');
    return res.status(503).json({
      error: 'Gmail appointment email is not configured yet. Please call us to arrange your appointment.'
    });
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: gmailUser,
      pass: gmailAppPassword.replace(/\s/g, '')
    },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000
  });

  const { values, error } = readForm(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const appointmentDetails = [
    `Appointment type: ${values.appointment_type}`,
    `Preferred boutique: ${values.preferred_boutique}`,
    `Preferred date: ${values.preferred_date}`,
    `Preferred time: ${values.preferred_time}`,
    `Name: ${values.first_name} ${values.last_name}`,
    `Email: ${values.email}`,
    `Phone: ${values.phone}`,
    `Interest: ${values.interest || 'Not specified'}`,
    `Budget: ${values.budget || 'Not specified'}`,
    `Additional notes: ${values.additional_notes || 'None'}`
  ].join('\n');

  try {
    await transporter.sendMail({
      from: { name: 'London Watch Klub Appointments', address: gmailUser },
      to: OWNER_EMAIL,
      replyTo: values.email,
      subject: 'New appointment request - London Watch Klub',
      text: appointmentDetails
    });
  } catch (sendError) {
    console.error('Appointment notification email failed:', {
      code: sendError.code || 'UNKNOWN',
      responseCode: sendError.responseCode || null
    });
    return res.status(502).json({
      error: 'We could not send your request right now. Please try again or call +44 7447743370.'
    });
  }

  let confirmationEmailSent = false;
  try {
    await transporter.sendMail({
      from: { name: 'London Watch Klub Appointments', address: gmailUser },
      to: values.email,
      replyTo: OWNER_EMAIL,
      subject: 'We received your appointment request - London Watch Klub',
      text: 'Thank you for contacting London Watch Klub. We have received your appointment request. This is not yet a confirmed booking; our team will contact you shortly to confirm availability.'
    });
    confirmationEmailSent = true;
  } catch (sendError) {
    console.error('Appointment confirmation email failed:', {
      code: sendError.code || 'UNKNOWN',
      responseCode: sendError.responseCode || null
    });
  }

  return res.status(200).json({
    message: confirmationEmailSent
      ? 'Your request was received. We have emailed you to confirm receipt and will contact you shortly to confirm availability.'
      : 'Your request was received by our team, but we could not send the confirmation email. We will contact you shortly; please call us if you need immediate assistance.',
    confirmationEmailSent
  });
};
