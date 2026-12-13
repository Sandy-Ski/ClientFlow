
import dotenv from 'dotenv';

dotenv.config();

const requiredEnvVariables = [
  'PORT',
  'JWT_SECRET',
];

for (const variable of requiredEnvVariables) {
  if (!process.env[variable]) {
    throw new Error(
      `Missing required environment variable: ${variable}`
    );
  }
}

const refreshTokenTtlDays = Number(
  process.env.REFRESH_TOKEN_TTL_DAYS || 7
);

if (
  !Number.isInteger(refreshTokenTtlDays) ||
  refreshTokenTtlDays < 1 ||
  refreshTokenTtlDays > 30
) {
  throw new Error(
    'REFRESH_TOKEN_TTL_DAYS must be an integer between 1 and 30.'
  );
}

export const env = {
  PORT: Number(process.env.PORT),
  NODE_ENV: process.env.NODE_ENV || 'development',

  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '15m',

  REFRESH_TOKEN_TTL_DAYS: refreshTokenTtlDays,

  COOKIE_SECURE: process.env.NODE_ENV === 'production',

  ADMIN_NAME: process.env.ADMIN_NAME || 'ClientFlow Admin',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || '',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '',

  DB_HOST: process.env.DB_HOST || 'localhost',
  DB_PORT: Number(process.env.DB_PORT || 3306),
  DB_USER: process.env.DB_USER || 'clientflow_user',
  DB_PASSWORD: process.env.DB_PASSWORD || '',
  DB_NAME: process.env.DB_NAME || 'clientflow_db',
  DB_SSL: process.env.DB_SSL === 'true',

  // Brevo SMTP configuration
  MAIL_HOST: process.env.MAIL_HOST || 'smtp-relay.brevo.com',
  MAIL_PORT: Number(process.env.MAIL_PORT || 587),
  MAIL_USER: process.env.MAIL_USER || '',
  MAIL_PASS: process.env.MAIL_PASS || '',
  MAIL_FROM: process.env.MAIL_FROM || '',
  MAIL_FROM_NAME: process.env.MAIL_FROM_NAME || 'ClientFlow',

  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
};
