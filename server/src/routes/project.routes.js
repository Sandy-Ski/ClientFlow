
import express from 'express';

import {
  getProjects,
  getProject,
  addProject,
  editProject,
  removeProject,
} from '../controllers/project.controller.js';

import { authorizeRoles } from '../middleware/role.middleware.js';

const router = express.Router();

// GET all projects
router.get('/', getProjects);

// GET project by ID
router.get('/:id', getProject);

// CREATE project
router.post('/', addProject);

// UPDATE project
router.put('/:id', editProject);

// DELETE project
router.delete('/:id', authorizeRoles('admin'), removeProject);

export default router;
