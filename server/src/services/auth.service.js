
import bcrypt from 'bcryptjs';
import {
  randomUUID,
  randomBytes,
  createHash,
} from 'node:crypto';

import { pool } from '../config/database.js';
import { env } from '../config/env.js';
import { sendEmail } from './email.service.js';

import {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
  getRefreshTokenExpiry,
} from '../utils/token.js';

const FRONTEND_URL = (
  env.FRONTEND_URL || 'http://localhost:5173'
).replace(/\/+$/, '');

const VERIFICATION_TOKEN_TTL_HOURS = 24;
const PASSWORD_RESET_TOKEN_TTL_MINUTES = 15;

// ==========================================
// EMAIL TOKEN HELPERS
// ==========================================

const generateEmailToken = () =>
  randomBytes(32).toString('hex');

const hashEmailToken = (token) =>
  createHash('sha256').update(token).digest('hex');

const getExpiryDate = (minutes) =>
  new Date(Date.now() + minutes * 60 * 1000);

// ==========================================
// EMAIL TEMPLATES
// ==========================================

const sendVerificationEmail = async (email, token) => {
  const verificationUrl =
    `${FRONTEND_URL}/verify-email?token=${encodeURIComponent(token)}`;

  await sendEmail({
    to: email,
    subject: 'Verify your ClientFlow email address',

    text: `Welcome to ClientFlow!

Please verify your email address using this link:

${verificationUrl}

This link expires in 24 hours.

If you did not create this account, you can ignore this email.`,

    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Verify your email</title>
        </head>

        <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:Arial,Helvetica,sans-serif;">

          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="padding:40px 16px;background-color:#f1f5f9;">
            <tr>
              <td align="center">

                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background-color:#ffffff;border-radius:12px;overflow:hidden;">

                  <tr>
                    <td align="center" style="padding:30px;background-color:#2563eb;">
                      <h1 style="margin:0;color:#ffffff;font-size:28px;">
                        ClientFlow
                      </h1>
                      <p style="margin:8px 0 0;color:#dbeafe;font-size:14px;">
                        Manage your work. Stay organized.
                      </p>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:36px 32px;">

                      <h2 style="margin:0 0 18px;color:#0f172a;font-size:23px;">
                        Welcome to ClientFlow!
                      </h2>

                      <p style="color:#475569;font-size:15px;line-height:1.7;">
                        Thank you for creating your account. We're excited to have you on board.
                      </p>

                      <p style="color:#475569;font-size:15px;line-height:1.7;">
                        Please verify your email address to activate your account and get started.
                      </p>

                      <table align="center" cellpadding="0" cellspacing="0" border="0" style="margin:28px auto;">
                        <tr>
                          <td align="center" bgcolor="#2563eb" style="border-radius:8px;">
                            <a href="${verificationUrl}"
                               target="_blank"
                               style="display:inline-block;padding:15px 28px;color:#ffffff;text-decoration:none;font-size:15px;font-weight:bold;">
                              Verify Email Address
                            </a>
                          </td>
                        </tr>
                      </table>

                      <p style="color:#64748b;font-size:13px;line-height:1.6;">
                        This verification link expires in <strong>24 hours</strong>.
                      </p>

                      <p style="color:#64748b;font-size:13px;line-height:1.6;">
                        If the button doesn't work, copy and paste this link into your browser:
                      </p>

                      <p style="font-size:12px;line-height:1.6;word-break:break-all;">
                        <a href="${verificationUrl}" style="color:#2563eb;">
                          ${verificationUrl}
                        </a>
                      </p>

                      <p style="margin-top:26px;color:#64748b;font-size:13px;line-height:1.6;">
                        If you didn't create this account, you can safely ignore this email.
                      </p>

                    </td>
                  </tr>

                  <tr>
                    <td align="center" style="padding:22px;background-color:#f8fafc;border-top:1px solid #e2e8f0;">
                      <p style="margin:0;color:#94a3b8;font-size:12px;">
                        © ${new Date().getFullYear()} ClientFlow. All rights reserved.
                      </p>
                      <p style="margin:8px 0 0;color:#94a3b8;font-size:12px;">
                        This is an automated email. Please do not reply.
                      </p>
                    </td>
                  </tr>

                </table>

              </td>
            </tr>
          </table>

        </body>
      </html>
    `,
  });
};

const sendPasswordResetEmail = async (email, token) => {
  const resetUrl =
    `${FRONTEND_URL}/reset-password?token=${encodeURIComponent(token)}`;

  await sendEmail({
    to: email,
    subject: 'Reset your ClientFlow password',

    text: `We received a request to reset your ClientFlow password.

Use this link to reset your password:

${resetUrl}

This link expires in 15 minutes.

If you did not request a password reset, you can ignore this email.`,

    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Reset your password</title>
        </head>

        <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:Arial,Helvetica,sans-serif;">

          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="padding:40px 16px;background-color:#f1f5f9;">
            <tr>
              <td align="center">

                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background-color:#ffffff;border-radius:12px;overflow:hidden;">

                  <tr>
                    <td align="center" style="padding:30px;background-color:#2563eb;">
                      <h1 style="margin:0;color:#ffffff;font-size:28px;">
                        ClientFlow
                      </h1>
                      <p style="margin:8px 0 0;color:#dbeafe;font-size:14px;">
                        Manage your work. Stay organized.
                      </p>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:36px 32px;">

                      <h2 style="margin:0 0 18px;color:#0f172a;font-size:23px;">
                        Reset your password
                      </h2>

                      <p style="color:#475569;font-size:15px;line-height:1.7;">
                        We received a request to reset your ClientFlow password.
                      </p>

                      <p style="color:#475569;font-size:15px;line-height:1.7;">
                        Click the button below to choose a new password.
                      </p>

                      <table align="center" cellpadding="0" cellspacing="0" border="0" style="margin:28px auto;">
                        <tr>
                          <td align="center" bgcolor="#2563eb" style="border-radius:8px;">
                            <a href="${resetUrl}"
                               target="_blank"
                               style="display:inline-block;padding:15px 28px;color:#ffffff;text-decoration:none;font-size:15px;font-weight:bold;">
                              Reset Password
                            </a>
                          </td>
                        </tr>
                      </table>

                      <p style="color:#64748b;font-size:13px;line-height:1.6;">
                        This password reset link expires in <strong>15 minutes</strong>.
                      </p>

                      <p style="color:#64748b;font-size:13px;line-height:1.6;">
                        If the button doesn't work, copy and paste this link into your browser:
                      </p>

                      <p style="font-size:12px;line-height:1.6;word-break:break-all;">
                        <a href="${resetUrl}" style="color:#2563eb;">
                          ${resetUrl}
                        </a>
                      </p>

                      <p style="margin-top:26px;color:#64748b;font-size:13px;line-height:1.6;">
                        If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
                      </p>

                    </td>
                  </tr>

                  <tr>
                    <td align="center" style="padding:22px;background-color:#f8fafc;border-top:1px solid #e2e8f0;">
                      <p style="margin:0;color:#94a3b8;font-size:12px;">
                        © ${new Date().getFullYear()} ClientFlow. All rights reserved.
                      </p>
                      <p style="margin:8px 0 0;color:#94a3b8;font-size:12px;">
                        This is an automated email. Please do not reply.
                      </p>
                    </td>
                  </tr>

                </table>

              </td>
            </tr>
          </table>

        </body>
      </html>
    `,
  });
};

// ==========================================
// EMAIL VERIFICATION TOKEN CREATION
// ==========================================

export const createEmailVerificationToken = async (
  userId,
  email
) => {
  const [users] = await pool.execute(
    `SELECT id
     FROM users
     WHERE id = ?
       AND deleted_at IS NULL
     LIMIT 1`,
    [userId]
  );

  if (!users.length) {
    return false;
  }

  const token = generateEmailToken();
  const tokenHash = hashEmailToken(token);

  const expiresAt = getExpiryDate(
    VERIFICATION_TOKEN_TTL_HOURS * 60
  );

  await pool.execute(
    `UPDATE email_verification_tokens
     SET used_at = UTC_TIMESTAMP()
     WHERE user_id = ?
       AND used_at IS NULL`,
    [userId]
  );

  await pool.execute(
    `INSERT INTO email_verification_tokens
       (user_id, token_hash, expires_at)
     VALUES (?, ?, ?)`,
    [userId, tokenHash, expiresAt]
  );

  try {
    await sendVerificationEmail(email, token);
    return true;
  } catch (error) {
    console.error(
      'Verification email could not be sent:',
      error.message
    );
    return false;
  }
};
// ==========================================
// VERIFY USER EMAIL
// ==========================================

export const verifyUserEmail = async (token) => {
  if (!token || typeof token !== 'string') {
    throw new Error('Invalid or expired verification link');
  }

  const tokenHash = hashEmailToken(token);
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.execute(
      `SELECT
         evt.id,
         evt.user_id,
         evt.used_at,
         (evt.expires_at <= UTC_TIMESTAMP()) AS is_expired,
         u.email_verified,
         u.deleted_at
       FROM email_verification_tokens evt
       INNER JOIN users u
         ON u.id = evt.user_id
       WHERE evt.token_hash = ?
       LIMIT 1
       FOR UPDATE`,
      [tokenHash]
    );

    const verificationToken = rows[0];

    if (
      !verificationToken ||
      verificationToken.deleted_at
    ) {
      throw new Error('Invalid or expired verification link');
    }

    if (Number(verificationToken.email_verified) === 1) {
      await connection.commit();
      return { alreadyVerified: true };
    }

    if (
      verificationToken.used_at ||
      Number(verificationToken.is_expired) === 1
    ) {
      throw new Error('Invalid or expired verification link');
    }

    await connection.execute(
      `UPDATE users
       SET email_verified = 1,
           email_verified_at = UTC_TIMESTAMP()
       WHERE id = ?
         AND deleted_at IS NULL`,
      [verificationToken.user_id]
    );

    await connection.execute(
      `UPDATE email_verification_tokens
       SET used_at = UTC_TIMESTAMP()
       WHERE user_id = ?
         AND used_at IS NULL`,
      [verificationToken.user_id]
    );

    await connection.commit();

    return { alreadyVerified: false };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};
// ==========================================
// RESEND VERIFICATION EMAIL
// ==========================================

export const resendVerificationEmail = async (email) => {
  const user = await findUserByEmail(email);

  if (
    !user ||
    user.deleted_at ||
    Number(user.is_active) !== 1 ||
    Number(user.email_verified) === 1
  ) {
    return false;
  }

  return createEmailVerificationToken(
    user.id,
    user.email
  );
};

// ==========================================
// PASSWORD RESET TOKEN CREATION
// ==========================================

export const createPasswordResetToken = async (email) => {
  const user = await findUserByEmail(email);

  if (
    !user ||
    user.deleted_at ||
    Number(user.is_active) !== 1 ||
    Number(user.email_verified) !== 1
  ) {
    return false;
  }

  const token = generateEmailToken();
  const tokenHash = hashEmailToken(token);

  const expiresAt = getExpiryDate(
    PASSWORD_RESET_TOKEN_TTL_MINUTES
  );

  await pool.execute(
    `UPDATE password_reset_tokens
     SET used_at = UTC_TIMESTAMP()
     WHERE user_id = ?
       AND used_at IS NULL`,
    [user.id]
  );

  await pool.execute(
    `INSERT INTO password_reset_tokens
       (user_id, token_hash, expires_at)
     VALUES (?, ?, ?)`,
    [user.id, tokenHash, expiresAt]
  );

  try {
    await sendPasswordResetEmail(user.email, token);
    return true;
  } catch (error) {
    console.error(
      'Password reset email could not be sent:',
      error.message
    );
    return false;
  }
};
// ==========================================
// RESET USER PASSWORD
// ==========================================

export const resetUserPassword = async (
  token,
  newPassword
) => {
  if (!token || typeof token !== 'string') {
    throw new Error('Invalid or expired password reset link');
  }

  if (
    typeof newPassword !== 'string' ||
    Buffer.byteLength(newPassword, 'utf8') < 8 ||
    Buffer.byteLength(newPassword, 'utf8') > 72
  ) {
    throw new Error('Password must be between 8 and 72 bytes');
  }

  const tokenHash = hashEmailToken(token);
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.execute(
      `SELECT
         prt.id,
         prt.user_id,
         u.deleted_at,
         u.is_active
       FROM password_reset_tokens prt
       INNER JOIN users u
         ON u.id = prt.user_id
       WHERE prt.token_hash = ?
         AND prt.used_at IS NULL
         AND prt.expires_at > UTC_TIMESTAMP()
       LIMIT 1
       FOR UPDATE`,
      [tokenHash]
    );

    const resetToken = rows[0];

    if (
      !resetToken ||
      resetToken.deleted_at ||
      Number(resetToken.is_active) !== 1
    ) {
      throw new Error('Invalid or expired password reset link');
    }

    const hashedPassword = await bcrypt.hash(
      newPassword,
      12
    );

    await connection.execute(
      `UPDATE users
       SET password_hash = ?
       WHERE id = ?
         AND deleted_at IS NULL`,
      [hashedPassword, resetToken.user_id]
    );

    await connection.execute(
      `UPDATE password_reset_tokens
       SET used_at = UTC_TIMESTAMP()
       WHERE user_id = ?
         AND used_at IS NULL`,
      [resetToken.user_id]
    );

    await connection.execute(
      `UPDATE refresh_tokens
       SET revoked_at = UTC_TIMESTAMP()
       WHERE user_id = ?
         AND revoked_at IS NULL`,
      [resetToken.user_id]
    );

    await connection.commit();
    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

// ==========================================
// REFRESH TOKEN SESSION MANAGEMENT
// ==========================================

export const createRefreshSession = async (userId) => {
  const refreshToken = generateRefreshToken();
  const tokenHash = hashRefreshToken(refreshToken);
  const familyId = randomUUID();
  const expiresAt = getRefreshTokenExpiry();

  await pool.execute(
    `INSERT INTO refresh_tokens
       (user_id, token_hash, family_id, expires_at)
     VALUES (?, ?, ?, ?)`,
    [
      userId,
      tokenHash,
      familyId,
      expiresAt,
    ]
  );

  return refreshToken;
};


export const rotateRefreshToken = async (refreshToken) => {
  const tokenHash = hashRefreshToken(refreshToken);
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.execute(
      `SELECT
         id,
         user_id,
         family_id,
         expires_at,
         revoked_at,
         (expires_at <= UTC_TIMESTAMP()) AS is_expired
       FROM refresh_tokens
       WHERE token_hash = ?
       LIMIT 1
       FOR UPDATE`,
      [tokenHash]
    );

    const storedToken = rows[0];

    if (!storedToken) {
      await connection.rollback();
      return null;
    }

    if (storedToken.revoked_at) {
      await connection.execute(
        `UPDATE refresh_tokens
         SET revoked_at = COALESCE(
           revoked_at,
           UTC_TIMESTAMP()
         )
         WHERE family_id = ?`,
        [storedToken.family_id]
      );

      await connection.commit();
      return { reuseDetected: true };
    }

    if (Number(storedToken.is_expired) === 1) {
      await connection.execute(
        `UPDATE refresh_tokens
         SET revoked_at = UTC_TIMESTAMP()
         WHERE family_id = ?
           AND revoked_at IS NULL`,
        [storedToken.family_id]
      );

      await connection.commit();
      return null;
    }

    const [users] = await connection.execute(
      `SELECT
         id,
         name,
         email,
         role,
         email_verified,
         email_verified_at,
         is_active,
         deleted_at
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [storedToken.user_id]
    );

    const user = users[0];

    if (
      !user ||
      user.deleted_at ||
      Number(user.email_verified) !== 1 ||
      Number(user.is_active) !== 1
    ) {
      await connection.execute(
        `UPDATE refresh_tokens
         SET revoked_at = UTC_TIMESTAMP()
         WHERE family_id = ?
           AND revoked_at IS NULL`,
        [storedToken.family_id]
      );

      await connection.commit();
      return null;
    }

    await connection.execute(
      `UPDATE refresh_tokens
       SET revoked_at = UTC_TIMESTAMP()
       WHERE id = ?
         AND revoked_at IS NULL`,
      [storedToken.id]
    );

    const newRefreshToken = generateRefreshToken();
    const newTokenHash = hashRefreshToken(newRefreshToken);
    const newExpiry = getRefreshTokenExpiry();

    await connection.execute(
      `INSERT INTO refresh_tokens
         (user_id, token_hash, family_id, expires_at)
       VALUES (?, ?, ?, ?)`,
      [
        storedToken.user_id,
        newTokenHash,
        storedToken.family_id,
        newExpiry,
      ]
    );

    await connection.commit();

    return {
      user,
      accessToken: generateAccessToken(user),
      refreshToken: newRefreshToken,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const revokeRefreshSession = async (refreshToken) => {
  const tokenHash = hashRefreshToken(refreshToken);

  const [result] = await pool.execute(
    `UPDATE refresh_tokens
     SET revoked_at = COALESCE(
       revoked_at,
       UTC_TIMESTAMP()
     )
     WHERE family_id = (
       SELECT family_id
       FROM (
         SELECT family_id
         FROM refresh_tokens
         WHERE token_hash = ?
         LIMIT 1
       ) AS matched_session
     )`,
    [tokenHash]
  );

  return result.affectedRows > 0;
};

export const revokeAllUserRefreshSessions = async (userId) => {
  const [result] = await pool.execute(
    `UPDATE refresh_tokens
     SET revoked_at = UTC_TIMESTAMP()
     WHERE user_id = ?
       AND revoked_at IS NULL`,
    [userId]
  );

  return result.affectedRows;
};

// ==========================================
// USER MANAGEMENT
// ==========================================

export const findUserByEmail = async (email) => {
  const normalizedEmail = email.trim().toLowerCase();

  const [rows] = await pool.execute(
    `SELECT
       id,
       name,
       email,
       password_hash,
       role,
       email_verified,
       email_verified_at,
       is_active,
       deleted_at
     FROM users
     WHERE email = ?
     LIMIT 1`,
    [normalizedEmail]
  );

  return rows[0] || null;
};

export const findUserById = async (id) => {
  const [rows] = await pool.execute(
    `SELECT
       id,
       name,
       email,
       role,
       email_verified,
       email_verified_at,
       is_active,
       deleted_at
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [id]
  );

  return rows[0] || null;
};
// ==========================================
// PROFILE MANAGEMENT
// ==========================================

export const updateUserProfile = async (
  userId,
  profileData
) => {
  const normalizedName = profileData.name.trim();
  const normalizedEmail = profileData.email.trim().toLowerCase();

  const currentUser = await findUserById(userId);

  if (!currentUser || currentUser.deleted_at) {
    return null;
  }

  if (normalizedEmail !== currentUser.email.toLowerCase()) {
    throw new Error(
      'Changing your email address is not available yet.'
    );
  }

  await pool.execute(
    `UPDATE users
     SET name = ?
     WHERE id = ?
       AND deleted_at IS NULL`,
    [normalizedName, userId]
  );

  return findUserById(userId);
};

// ==========================================
// PASSWORD MANAGEMENT
// ==========================================

export const changeUserPassword = async (
  userId,
  currentPassword,
  newPassword
) => {
  const [rows] = await pool.execute(
    `SELECT password_hash
     FROM users
     WHERE id = ?
       AND deleted_at IS NULL
       AND is_active = 1
     LIMIT 1`,
    [userId]
  );

  const user = rows[0];

  if (!user) {
    return null;
  }

  const isPasswordValid = await bcrypt.compare(
    currentPassword,
    user.password_hash
  );

  if (!isPasswordValid) {
    throw new Error('Current password is incorrect');
  }

  const hashedPassword = await bcrypt.hash(
    newPassword,
    12
  );

  await pool.execute(
    `UPDATE users
     SET password_hash = ?
     WHERE id = ?
       AND deleted_at IS NULL
       AND is_active = 1`,
    [hashedPassword, userId]
  );

  await revokeAllUserRefreshSessions(userId);

  return true;
};
// ==========================================
// REGISTRATION
// ==========================================

export const registerUser = async (userData) => {
  const normalizedEmail = userData.email.trim().toLowerCase();
  const normalizedName = userData.name.trim();

  const existingUser = await findUserByEmail(normalizedEmail);

  if (existingUser) {
    throw new Error('Email is already registered');
  }

  const hashedPassword = await bcrypt.hash(
    userData.password,
    12
  );

  try {
    const [result] = await pool.execute(
      `INSERT INTO users
         (name, email, password_hash, role)
       VALUES (?, ?, ?, ?)`,
      [
        normalizedName,
        normalizedEmail,
        hashedPassword,
        'member',
      ]
    );

    const user = {
      id: result.insertId,
      name: normalizedName,
      email: normalizedEmail,
      role: 'member',
      email_verified: 0,
    };

    const verificationEmailSent =
      await createEmailVerificationToken(
        user.id,
        user.email
      );

    return {
      ...user,
      verificationEmailSent,
    };
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw new Error('Email is already registered');
    }

    throw error;
  }
};

// ==========================================
// LOGIN
// ==========================================

export const loginUser = async (email, password) => {
  const user = await findUserByEmail(email);

  if (!user) {
    throw new Error('Invalid email or password');
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password_hash
  );

  if (!isPasswordValid) {
    throw new Error('Invalid email or password');
  }

  if (user.deleted_at) {
    throw new Error('ACCOUNT_DELETED');
  }

  if (Number(user.is_active) !== 1) {
    throw new Error('ACCOUNT_DEACTIVATED');
  }

  if (!user.email_verified) {
    throw new Error('EMAIL_NOT_VERIFIED');
  }

  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    email_verified: user.email_verified,
    email_verified_at: user.email_verified_at,
  };

  const refreshToken = await createRefreshSession(user.id);

  return {
    user: safeUser,
    accessToken: generateAccessToken(safeUser),
    refreshToken,
  };
};

// ==========================================
// INITIAL ADMIN ACCOUNT
// ==========================================

export const ensureInitialAdmin = async () => {
  const adminEmail = env.ADMIN_EMAIL.trim().toLowerCase();
  const adminPassword = env.ADMIN_PASSWORD;
  const adminName = env.ADMIN_NAME.trim();

  if (!adminEmail && !adminPassword) {
    console.log(
      'Admin provisioning skipped: no admin credentials configured.'
    );
    return;
  }

  if (!adminEmail || !adminPassword) {
    throw new Error(
      'Both ADMIN_EMAIL and ADMIN_PASSWORD are required.'
    );
  }

  if (adminPassword.length < 12) {
    throw new Error(
      'Admin password must be at least 12 characters long.'
    );
  }

  const existingUser = await findUserByEmail(adminEmail);

  if (existingUser) {
  // Do not automatically restore a soft-deleted admin account.
  if (existingUser.deleted_at) {
    throw new Error(
      'Configured initial admin account has been deleted.'
    );
  }

  if (existingUser.role !== 'admin') {
    throw new Error(
      'Admin email already belongs to a non-admin user.'
    );
  }

  if (!existingUser.email_verified) {
    await pool.execute(
      `UPDATE users
       SET email_verified = 1,
           email_verified_at = COALESCE(
             email_verified_at,
             UTC_TIMESTAMP()
           )
       WHERE id = ?
         AND deleted_at IS NULL`,
      [existingUser.id]
    );
  }

  console.log('Initial admin account already exists.');
  return;
}

  const hashedPassword = await bcrypt.hash(
    adminPassword,
    12
  );

  await pool.execute(
    `INSERT INTO users
       (name, email, password_hash, role,
        email_verified, email_verified_at)
     VALUES (?, ?, ?, ?, 1, UTC_TIMESTAMP())`,
    [
      adminName || 'ClientFlow Admin',
      adminEmail,
      hashedPassword,
      'admin',
    ]
  );

  console.log('Initial admin account created successfully.');
};
