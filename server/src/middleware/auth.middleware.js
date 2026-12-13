
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { findUserById } from '../services/auth.service.js';

export const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please provide a token.',
    });
  }

  const token = authHeader.split(' ')[1];

  let decoded;

  try {
    decoded = jwt.verify(token, env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.',
    });
  }

  try {
    const user = await findUserById(decoded.sub);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User no longer exists.',
      });
    }

    // Block soft-deleted accounts.
    if (user.deleted_at) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deleted.',
      });
    }

    // Block deactivated accounts.
    if (Number(user.is_active) !== 1) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated.',
      });
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      is_active: user.is_active,
    };

    next();
  } catch (error) {
    next(error);
  }
};
