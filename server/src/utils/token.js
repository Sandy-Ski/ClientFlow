
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { env } from '../config/env.js';

// Generate short-lived access token
export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      role: user.role,
    },
    env.JWT_SECRET,
    {
      subject: String(user.id),
      expiresIn: env.JWT_EXPIRES_IN,
    }
  );
};

// Generate a cryptographically secure refresh token
export const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString('hex');
};

// Hash refresh token before storing it in the database
export const hashRefreshToken = (token) => {
  return crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');
};

// Calculate refresh token expiry date
export const getRefreshTokenExpiry = () => {
  const expiryDate = new Date();

  expiryDate.setDate(
    expiryDate.getDate() + env.REFRESH_TOKEN_TTL_DAYS
  );

  return expiryDate;
};
