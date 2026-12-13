
import express from 'express';

import {
  getUsers,
  getUser,
  changeUserRole,
  changeUserStatus,
  removeUser,
} from '../controllers/user.controller.js';

const router = express.Router();

// GET all users (pagination, search and filters)
router.get('/', getUsers);

// GET individual user
router.get('/:id', getUser);

// UPDATE user role
router.patch('/:id/role', changeUserRole);

// ACTIVATE / DEACTIVATE user
router.patch('/:id/status', changeUserStatus);

router.delete('/:id', removeUser);

export default router;
