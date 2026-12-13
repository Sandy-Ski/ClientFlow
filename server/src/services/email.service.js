
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

const transporter = nodemailer.createTransport({
  host: env.MAIL_HOST,
  port: env.MAIL_PORT,
  secure: env.MAIL_PORT === 465,
  auth: {
    user: env.MAIL_USER,
    pass: env.MAIL_PASS,
  },
});

// Send an email
export const sendEmail = async ({
  to,
  subject,
  text,
  html,
}) => {
  if (
    !env.MAIL_HOST ||
    !env.MAIL_USER ||
    !env.MAIL_PASS ||
    !env.MAIL_FROM
  ) {
    throw new Error('Brevo SMTP configuration is incomplete.');
  }

  return transporter.sendMail({
    from: `"${env.MAIL_FROM_NAME}" <${env.MAIL_FROM}>`,
    to,
    subject,
    text,
    html,
  });
};

// Verify Brevo SMTP connection
export const verifyEmailConnection = async () => {
  return transporter.verify();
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
