
import {
  registerUser,
  loginUser,
  findUserById,
  updateUserProfile,
  changeUserPassword,
  rotateRefreshToken,
  revokeRefreshSession,
  revokeAllUserRefreshSessions,
  verifyUserEmail,
  resendVerificationEmail,
  createPasswordResetToken,
  resetUserPassword,
} from '../services/auth.service.js';

import { env } from '../config/env.js';

const REFRESH_COOKIE_NAME = 'clientflow_refresh';

const refreshCookieOptions = {
  httpOnly: true,
  secure: env.COOKIE_SECURE,
  sameSite: 'none',
  path: '/api/auth',
  maxAge: env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
};

const clearRefreshCookie = (res) => {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: 'none',
    path: '/api/auth',
  });
};

const setRefreshCookie = (res, token) => {
  res.cookie(REFRESH_COOKIE_NAME, token, refreshCookieOptions);
};

const isValidEmail = (email) =>
  typeof email === 'string' &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

const isValidPassword = (password) =>
  typeof password === 'string' &&
  password.length >= 8 &&
  Buffer.byteLength(password, 'utf8') <= 72;


// ==========================================
// REGISTER
// ==========================================

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required.',
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be between 8 and 72 bytes.',
      });
    }

    if (name.trim().length > 100 || email.trim().length > 254) {
      return res.status(400).json({
        success: false,
        message: 'Name or email is too long.',
      });
    }

    const user = await registerUser({ name, email, password });

    const message = user.verificationEmailSent
      ? 'Account created successfully. Please check your email to verify your account before logging in.'
      : 'Account created successfully, but the verification email could not be sent. Please request another verification email.';

    return res.status(201).json({
      success: true,
      message,
      verificationEmailSent: user.verificationEmailSent,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        email_verified: user.email_verified,
      },
    });
  } catch (error) {
    if (error.message === 'Email is already registered') {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};


// ==========================================
// LOGIN
// ==========================================

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Valid email and password are required.',
      });
    }

    const result = await loginUser(email, password);

    setRefreshCookie(res, result.refreshToken);

    const { refreshToken, ...responseData } = result;

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      ...responseData,
    });
  } catch (error) {
    if (error.message === 'Invalid email or password') {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (error.message === 'EMAIL_NOT_VERIFIED') {
      return res.status(403).json({
        success: false,
        code: 'EMAIL_NOT_VERIFIED',
        message: 'Please verify your email address before logging in.',
      });
    }

    // NEW: Handle deactivated accounts.
    if (error.message === 'ACCOUNT_DEACTIVATED') {
      return res.status(403).json({
        success: false,
        code: 'ACCOUNT_DEACTIVATED',
        message: 'Your account has been deactivated. Please contact an administrator.',
      });
    }

    next(error);
  }
};


// ==========================================
// VERIFY EMAIL
// ==========================================

export const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.body;

    if (typeof token !== 'string' || !token.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Verification token is required.',
      });
    }

    const result = await verifyUserEmail(token);

    return res.status(200).json({
      success: true,
      alreadyVerified: result.alreadyVerified,
      message: result.alreadyVerified
        ? 'Your email address is already verified. You can safely log in.'
        : 'Email verified successfully. You can now log in.',
    });
  } catch (error) {
    if (error.message === 'Invalid or expired verification link') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};


// ==========================================
// RESEND VERIFICATION EMAIL
// ==========================================

export const resendVerification = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    await resendVerificationEmail(email);

    return res.status(200).json({
      success: true,
      message: 'If an unverified account exists for this email, a verification email has been sent.',
    });
  } catch (error) {
    next(error);
  }
};


// ==========================================
// FORGOT PASSWORD
// ==========================================

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    await createPasswordResetToken(email);

    return res.status(200).json({
      success: true,
      message: 'If a verified account exists for this email, a password reset link has been sent.',
    });
  } catch (error) {
    next(error);
  }
};


// ==========================================
// RESET PASSWORD
// ==========================================

export const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;

    if (
      typeof token !== 'string' ||
      !token.trim() ||
      typeof newPassword !== 'string' ||
      !newPassword
    ) {
      return res.status(400).json({
        success: false,
        message: 'Reset token and new password are required.',
      });
    }

    if (!isValidPassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be between 8 and 72 bytes.',
      });
    }

    await resetUserPassword(token, newPassword);

    clearRefreshCookie(res);

    return res.status(200).json({
      success: true,
      message: 'Password reset successfully. Please log in with your new password.',
    });
  } catch (error) {
    if (error.message === 'Invalid or expired password reset link') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};


// ==========================================
// REFRESH ACCESS TOKEN
// ==========================================

export const refresh = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token is missing.',
      });
    }

    const result = await rotateRefreshToken(refreshToken);

    if (!result || result.reuseDetected) {
      clearRefreshCookie(res);

      return res.status(401).json({
        success: false,
        message: result?.reuseDetected
          ? 'Session reuse detected. Please log in again.'
          : 'Session expired. Please log in again.',
      });
    }

    setRefreshCookie(res, result.refreshToken);

    return res.status(200).json({
      success: true,
      message: 'Access token refreshed successfully.',
      user: result.user,
      accessToken: result.accessToken,
    });
  } catch (error) {
    next(error);
  }
};


// ==========================================
// LOGOUT
// ==========================================

export const logout = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    if (refreshToken) {
      await revokeRefreshSession(refreshToken);
    }

    clearRefreshCookie(res);

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (error) {
    next(error);
  }
};


// ==========================================
// LOGOUT ALL SESSIONS
// ==========================================

export const logoutAll = async (req, res, next) => {
  try {
    await revokeAllUserRefreshSessions(req.user.id);

    clearRefreshCookie(res);

    return res.status(200).json({
      success: true,
      message: 'All sessions have been logged out.',
    });
  } catch (error) {
    next(error);
  }
};


// ==========================================
// GET CURRENT USER
// ==========================================

export const getMe = async (req, res, next) => {
  try {
    const user = await findUserById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        email_verified: user.email_verified,
        email_verified_at: user.email_verified_at,
        is_active: user.is_active,
      },
    });
  } catch (error) {
    next(error);
  }
};


// ==========================================
// UPDATE PROFILE
// ==========================================

export const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      !name.trim() ||
      !email.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Valid name and email are required.',
      });
    }

    if (name.trim().length > 100 || email.trim().length > 254) {
      return res.status(400).json({
        success: false,
        message: 'Name or email is too long.',
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    const user = await updateUserProfile(req.user.id, { name, email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        email_verified: user.email_verified,
      },
    });
  } catch (error) {
    if (error.message === 'Email is already registered') {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};


// ==========================================
// CHANGE PASSWORD
// ==========================================

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (
      typeof currentPassword !== 'string' ||
      typeof newPassword !== 'string' ||
      !currentPassword ||
      !newPassword
    ) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required.',
      });
    }

    if (!isValidPassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message: 'New password must be between 8 and 72 bytes.',
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from the current password.',
      });
    }

    const result = await changeUserPassword(
      req.user.id,
      currentPassword,
      newPassword
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    clearRefreshCookie(res);

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully. Please log in again.',
    });
  } catch (error) {
    if (error.message === 'Current password is incorrect') {
      return res.status(401).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};
