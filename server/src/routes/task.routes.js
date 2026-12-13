
import express from 'express';

import {
  getTasks,
  getTask,
  getProjectTasks,
  addTask,
  editTask,
  removeTask,
} from '../controllers/task.controller.js';

const router = express.Router();

// GET all tasks
router.get('/', getTasks);

// GET tasks belonging to a project
router.get('/project/:projectId', getProjectTasks);

// GET task by ID
router.get('/:id', getTask);

// CREATE task
router.post('/', addTask);

// UPDATE task
router.put('/:id', editTask);

// DELETE task
router.delete('/:id', removeTask);

export default router;
