
import express from 'express';

import {
  fetchNotifications,
  markAsRead,
  markAllAsRead,
  removeNotification,
} from '../controllers/notification.controller.js';

const router = express.Router();

// GET /api/notifications
router.get('/', fetchNotifications);

// PATCH /api/notifications/read-all
router.patch('/read-all', markAllAsRead);

// PATCH /api/notifications/:id/read
router.patch('/:id/read', markAsRead);

// DELETE /api/notifications/:id
router.delete('/:id', removeNotification);

export default router;
