
import { env } from '../config/env.js';

const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email';

// Send an email through Brevo HTTP API
export const sendEmail = async ({
  to,
  subject,
  text,
  html,
}) => {
  if (!env.BREVO_API_KEY || !env.MAIL_FROM) {
    throw new Error('Brevo API configuration is incomplete.');
  }

  if (!to || !subject || (!text && !html)) {
    throw new Error('Recipient, subject, and email content are required.');
  }

  const response = await fetch(BREVO_API_URL, {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'api-key': env.BREVO_API_KEY,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      sender: {
        name: env.MAIL_FROM_NAME || 'ClientFlow',
        email: env.MAIL_FROM,
      },
      to: [{ email: to }],
      subject,
      ...(text ? { textContent: text } : {}),
      ...(html ? { htmlContent: html } : {}),
    }),
    signal: AbortSignal.timeout(15000),
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      `Brevo API error (${response.status}): ${
        result.message || 'Email could not be sent.'
      }`
    );
  }

  return result;
};

// No SMTP connection is needed with the HTTP API.
export const verifyEmailConnection = async () => {
  if (!env.BREVO_API_KEY || !env.MAIL_FROM) {
    throw new Error('Brevo API configuration is incomplete.');
  }

  return true;
};

// Send a test email through Brevo
export const sendTestEmail = async (to) => {
  if (!to) {
    throw new Error('Please provide a recipient email address.');
  }

  return sendEmail({
    to,
    subject: 'ClientFlow - Brevo Email Test',
    text: 'Congratulations! Your ClientFlow Brevo email configuration is working.',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <title>ClientFlow Email Test</title>
        </head>
        <body style="margin:0;padding:40px;background:#f1f5f9;font-family:Arial,sans-serif;">
          <div style="max-width:560px;margin:auto;padding:32px;background:#ffffff;border-radius:12px;">
            <h1 style="color:#2563eb;">ClientFlow</h1>
            <h2 style="color:#0f172a;">Brevo Email Test</h2>
            <p style="color:#475569;line-height:1.6;">
              Your ClientFlow application successfully sent this test email through Brevo.
            </p>
          </div>
        </body>
      </html>
    `,
  });
};
