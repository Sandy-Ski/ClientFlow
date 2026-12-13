
import {
  getAllUsers,
  getUserById,
  updateUserRole,
  updateUserStatus,
  deleteUser,
} from '../services/user.service.js';
// ==========================================
// VALIDATE USER ID
// ==========================================

const isValidId = (id) =>
  /^\d+$/.test(String(id)) && Number(id) > 0;


// ==========================================
// GET ALL USERS
// ==========================================

export const getUsers = async (req, res, next) => {
  try {
    const {
      page = '1',
      limit = '10',
      search = '',
      role = '',
      status = '',
    } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        success: false,
        message: 'Page must be positive and limit must be between 1 and 100.',
      });
    }

    if (!['', 'admin', 'member'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role filter.',
      });
    }

    if (!['', 'active', 'inactive'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid account status filter.',
      });
    }

    if (typeof search !== 'string' || search.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Search must be a string of at most 100 characters.',
      });
    }

    const result = await getAllUsers({
      page: pageNumber,
      limit: limitNumber,
      search,
      role,
      status,
    });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};


// ==========================================
// GET SINGLE USER
// ==========================================

export const getUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID.',
      });
    }

    const user = await getUserById(Number(id));

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};


// ==========================================
// UPDATE USER ROLE
// ==========================================

export const changeUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID.',
      });
    }

    if (!['admin', 'member'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be either admin or member.',
      });
    }

    const user = await updateUserRole(
      Number(id),
      role,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: 'User role updated successfully.',
      user,
    });
  } catch (error) {
    if (error.code === 'USER_NOT_FOUND') {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    if (
      error.code === 'SELF_ROLE_CHANGE' ||
      error.code === 'LAST_ADMIN_PROTECTION'
    ) {
      return res.status(403).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};


// ==========================================
// UPDATE USER ACCOUNT STATUS
// ==========================================

export const changeUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID.',
      });
    }

    if (typeof is_active !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'is_active must be a boolean value.',
      });
    }

    const user = await updateUserStatus(
      Number(id),
      is_active,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: is_active
        ? 'User account activated successfully.'
        : 'User account deactivated successfully.',
      user,
    });
  } catch (error) {
    if (error.code === 'USER_NOT_FOUND') {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    if (
      error.code === 'SELF_DEACTIVATION' ||
      error.code === 'LAST_ADMIN_PROTECTION'
    ) {
      return res.status(403).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};



// ==========================================
// SOFT DELETE USER
// ==========================================

export const removeUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID.',
      });
    }

    await deleteUser(Number(id), req.user.id);

    return res.status(200).json({
      success: true,
      message: 'User deleted successfully.',
    });
  } catch (error) {
    if (error.code === 'USER_NOT_FOUND') {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    if (error.code === 'SELF_DELETION') {
      return res.status(403).json({
        success: false,
        message: error.message,
      });
    }

    if (error.code === 'LAST_ADMIN_PROTECTION') {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};
