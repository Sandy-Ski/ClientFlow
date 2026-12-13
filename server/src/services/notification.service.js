
import { pool } from '../config/database.js';

export const getNotifications = async (
  userId,
  { limit = 20, offset = 0 } = {}
) => {
  limit = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 20));
  offset = Math.max(0, Number.parseInt(offset, 10) || 0);

  const [rows] = await pool.query(
    `SELECT
       id,
       user_id AS userId,
       type,
       title,
       message,
       entity_type AS entityType,
       entity_id AS entityId,
       is_read AS isRead,
       created_at AS createdAt
     FROM notifications
     WHERE user_id = ?
     ORDER BY created_at DESC, id DESC
     LIMIT ${limit} OFFSET ${offset}`,
    [userId]
  );

  return rows;
};

export const getUnreadNotificationCount = async (userId) => {
  const [rows] = await pool.execute(
    `SELECT COUNT(*) AS unreadCount
     FROM notifications
     WHERE user_id = ? AND is_read = FALSE`,
    [userId]
  );

  return Number(rows[0].unreadCount);
};

export const createNotification = async ({
  userId,
  type,
  title,
  message,
  entityType = null,
  entityId = null,
}) => {
  const [result] = await pool.execute(
    `INSERT INTO notifications
      (user_id, type, title, message, entity_type, entity_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [userId, type, title, message, entityType, entityId]
  );

  return result.insertId;
};

export const markNotificationAsRead = async (notificationId, userId) => {
  const [result] = await pool.execute(
    `UPDATE notifications
     SET is_read = TRUE
     WHERE id = ? AND user_id = ?`,
    [notificationId, userId]
  );

  return result.affectedRows;
};

export const markAllNotificationsAsRead = async (userId) => {
  const [result] = await pool.execute(
    `UPDATE notifications
     SET is_read = TRUE
     WHERE user_id = ? AND is_read = FALSE`,
    [userId]
  );

  return result.affectedRows;
};

export const deleteNotification = async (notificationId, userId) => {
  const [result] = await pool.execute(
    `DELETE FROM notifications
     WHERE id = ? AND user_id = ?`,
    [notificationId, userId]
  );

  return result.affectedRows;
};
