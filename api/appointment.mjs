const OWNER_EMAIL = 'londonwatchklub@gmail.com';
const RESEND_ENDPOINT = 'https://api.resend.com/emails';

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

async function sendEmail(apiKey, from, payload) {
  const response = await fetch(RESEND_ENDPOINT, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ from, ...payload })
  });

  if (!response.ok) {
    console.error(`Resend email request failed with status ${response.status}.`);
  }
  return response.ok;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) {
    console.error('Appointment email service is missing RESEND_API_KEY or RESEND_FROM_EMAIL.');
    return res.status(503).json({
      error: 'Appointment email is not configured yet. Please call us to arrange your appointment.'
    });
  }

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

  let ownerEmailSent;
  try {
    ownerEmailSent = await sendEmail(apiKey, from, {
      to: [OWNER_EMAIL],
      reply_to: values.email,
      subject: 'New appointment request - London Watch Klub',
      text: appointmentDetails
    });
  } catch (sendError) {
    console.error('Appointment notification request failed:', sendError.message);
    return res.status(502).json({
      error: 'We could not send your request right now. Please try again or call +44 7447743370.'
    });
  }

  if (!ownerEmailSent) {
    return res.status(502).json({
      error: 'We could not send your request right now. Please try again or call +44 7447743370.'
    });
  }

  let confirmationEmailSent = false;
  try {
    confirmationEmailSent = await sendEmail(apiKey, from, {
      to: [values.email],
      subject: 'We received your appointment request - London Watch Klub',
      text: 'Thank you for contacting London Watch Klub. We have received your appointment request. This is not yet a confirmed booking; our team will contact you shortly to confirm availability.'
    });
  } catch (sendError) {
    console.error('Appointment confirmation email request failed:', sendError.message);
  }

  return res.status(200).json({
    message: confirmationEmailSent
      ? 'Your request was received. We have emailed you to confirm receipt and will contact you shortly to confirm availability.'
      : 'Your request was received by our team, but we could not send the confirmation email. We will contact you shortly; please call us if you need immediate assistance.',
    confirmationEmailSent
  });
};
