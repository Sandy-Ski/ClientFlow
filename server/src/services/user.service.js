
import { pool } from '../config/database.js';

// ==========================================
// SAFE USER FIELDS
// ==========================================

const USER_FIELDS = `
  id,
  name,
  email,
  role,
  email_verified,
  email_verified_at,
  is_active,
  deleted_at,
  created_at,
  updated_at
`;


// ==========================================
// GET ALL USERS
// ==========================================

export const getAllUsers = async ({
  page = 1,
  limit = 10,
  search = '',
  role = '',
  status = '',
} = {}) => {
  page = Math.max(1, Number.parseInt(page, 10) || 1);
  limit = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 10));

  const conditions = [];
  const values = [];

  // Soft-deleted users are excluded from the normal user list.
conditions.push('deleted_at IS NULL');

  if (search.trim()) {
    conditions.push('(name LIKE ? OR email LIKE ?)');
    const searchTerm = `%${search.trim()}%`;
    values.push(searchTerm, searchTerm);
  }

  if (role) {
    conditions.push('role = ?');
    values.push(role);
  }

  if (status === 'active') {
    conditions.push('is_active = 1');
  } else if (status === 'inactive') {
    conditions.push('is_active = 0');
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : '';

  const offset = (page - 1) * limit;

const [users] = await pool.query(
  `SELECT ${USER_FIELDS}
   FROM users
   ${whereClause}
   ORDER BY created_at DESC
   LIMIT ${limit} OFFSET ${offset}`,
  values
);

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM users
     ${whereClause}`,
    values
  );

  return {
    users,
    pagination: {
      page,
      limit,
      total: countRows[0].total,
      totalPages: Math.ceil(countRows[0].total / limit),
    },
  };
};


// ==========================================
// GET USER BY ID
// ==========================================

export const getUserById = async (id) => {
  const [rows] = await pool.execute(
    `SELECT ${USER_FIELDS}
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [id]
  );

  return rows[0] || null;
};


// ==========================================
// UPDATE USER ROLE
// ==========================================

export const updateUserRole = async (id, newRole, adminId) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Prevent an admin from changing their own role.
    if (Number(id) === Number(adminId)) {
      const error = new Error('You cannot change your own admin role.');
      error.code = 'SELF_ROLE_CHANGE';
      throw error;
    }

    // Lock active admin records to protect the last admin.
    const [activeAdmins] = await connection.execute(
      `SELECT id
       FROM users
       WHERE role = 'admin' AND is_active = 1
       FOR UPDATE`
    );

    const [targetRows] = await connection.execute(
      `SELECT id, role, is_active
       FROM users
       WHERE id = ?
       FOR UPDATE`,
      [id]
    );

    if (!targetRows.length) {
      const error = new Error('User not found.');
      error.code = 'USER_NOT_FOUND';
      throw error;
    }

    const target = targetRows[0];

    if (
      target.role === 'admin' &&
      Number(target.is_active) === 1 &&
      newRole !== 'admin' &&
      activeAdmins.length <= 1
    ) {
      const error = new Error('The last active administrator cannot be demoted.');
      error.code = 'LAST_ADMIN_PROTECTION';
      throw error;
    }

    await connection.execute(
      `UPDATE users
       SET role = ?
       WHERE id = ?`,
      [newRole, id]
    );

    await connection.commit();

    return await getUserById(id);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};


// ==========================================
// UPDATE USER ACCOUNT STATUS
// ==========================================

export const updateUserStatus = async (id, isActive, adminId) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Prevent an admin from deactivating themselves.
    if (Number(id) === Number(adminId) && !isActive) {
      const error = new Error('You cannot deactivate your own account.');
      error.code = 'SELF_DEACTIVATION';
      throw error;
    }

    // Lock active admin records to protect the last admin.
    const [activeAdmins] = await connection.execute(
      `SELECT id
       FROM users
       WHERE role = 'admin' AND is_active = 1
       FOR UPDATE`
    );

    const [targetRows] = await connection.execute(
      `SELECT id, role, is_active
       FROM users
       WHERE id = ?
       FOR UPDATE`,
      [id]
    );

    if (!targetRows.length) {
      const error = new Error('User not found.');
      error.code = 'USER_NOT_FOUND';
      throw error;
    }

    const target = targetRows[0];

    if (
      target.role === 'admin' &&
      Number(target.is_active) === 1 &&
      !isActive &&
      activeAdmins.length <= 1
    ) {
      const error = new Error('The last active administrator cannot be deactivated.');
      error.code = 'LAST_ADMIN_PROTECTION';
      throw error;
    }

    await connection.execute(
      `UPDATE users
       SET is_active = ?
       WHERE id = ?`,
      [isActive ? 1 : 0, id]
    );

    await connection.commit();

    return await getUserById(id);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};


// ==========================================
// SOFT DELETE USER
// ==========================================

export const deleteUser = async (id, adminId) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Prevent an admin from deleting their own account.
    if (Number(id) === Number(adminId)) {
      const error = new Error('You cannot delete your own account.');
      error.code = 'SELF_DELETION';
      throw error;
    }

    // Lock active admin records to protect the last active admin.
    const [activeAdmins] = await connection.execute(
      `SELECT id
       FROM users
       WHERE role = 'admin'
         AND is_active = 1
         AND deleted_at IS NULL
       FOR UPDATE`
    );

    const [targetRows] = await connection.execute(
      `SELECT id, role, is_active, deleted_at
       FROM users
       WHERE id = ?
       FOR UPDATE`,
      [id]
    );

    if (!targetRows.length || targetRows[0].deleted_at) {
      const error = new Error('User not found.');
      error.code = 'USER_NOT_FOUND';
      throw error;
    }

    const target = targetRows[0];

    // Prevent deletion of the last active administrator.
    if (
      target.role === 'admin' &&
      Number(target.is_active) === 1 &&
      activeAdmins.length <= 1
    ) {
      const error = new Error(
        'The last active administrator cannot be deleted.'
      );
      error.code = 'LAST_ADMIN_PROTECTION';
      throw error;
    }

    // Soft-delete the account instead of permanently removing it.
    await connection.execute(
      `UPDATE users
       SET deleted_at = UTC_TIMESTAMP(),
           is_active = 0
       WHERE id = ?
         AND deleted_at IS NULL`,
      [id]
    );

    // Revoke all refresh-token sessions.
    await connection.execute(
      `UPDATE refresh_tokens
       SET revoked_at = UTC_TIMESTAMP()
       WHERE user_id = ?
         AND revoked_at IS NULL`,
      [id]
    );

    // Invalidate pending password-reset tokens.
    await connection.execute(
      `UPDATE password_reset_tokens
       SET used_at = UTC_TIMESTAMP()
       WHERE user_id = ?
         AND used_at IS NULL`,
      [id]
    );

    // Invalidate pending email-verification tokens.
    await connection.execute(
      `UPDATE email_verification_tokens
       SET used_at = UTC_TIMESTAMP()
       WHERE user_id = ?
         AND used_at IS NULL`,
      [id]
    );

    await connection.commit();

    return {
      id: target.id,
      deleted: true,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

