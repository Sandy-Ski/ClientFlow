
import express from 'express';

import {
  getClients,
  getClient,
  addClient,
  editClient,
  removeClient,
} from '../controllers/client.controller.js';

import { authorizeRoles } from '../middleware/role.middleware.js';
const router = express.Router();

// GET all clients
router.get('/', getClients);

// GET a single client
router.get('/:id', getClient);

// CREATE a client
router.post('/', addClient);

// UPDATE a client
router.put('/:id', editClient);

// DELETE a client
router.delete('/:id', authorizeRoles('admin'), removeClient);

export default router;
