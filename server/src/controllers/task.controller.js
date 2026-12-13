import {
  getAllTasks,
  getTaskById,
  getTasksByProject,
  createTask,
  updateTask,
  deleteTask,
} from '../services/task.service.js';

const validStatuses = [
  'todo',
  'in_progress',
  'review',
  'completed',
];

const validPriorities = ['low', 'medium', 'high'];

// GET /api/tasks
export const getTasks = async (req, res, next) => {
  try {
    const tasks = await getAllTasks(req.user);

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks/:id
export const getTask = async (req, res, next) => {
  try {
    const task = await getTaskById(req.params.id, req.user);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks/project/:projectId
export const getProjectTasks = async (req, res, next) => {
  try {
    const projectId = Number(req.params.projectId);

    if (!Number.isInteger(projectId) || projectId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID',
      });
    }

    const tasks = await getTasksByProject(projectId, req.user);

    if (tasks === null) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/tasks
export const addTask = async (req, res, next) => {
  try {
    const { projectId, title, status, priority } = req.body;

    if (
      projectId === undefined ||
      projectId === null ||
      projectId === '' ||
      !Number.isInteger(Number(projectId)) ||
      Number(projectId) <= 0 ||
      typeof title !== 'string' ||
      !title.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'A valid Project ID and task title are required',
      });
    }

    if (status !== undefined && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task status',
      });
    }

    if (priority !== undefined && !validPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task priority',
      });
    }

    const task = await createTask(req.body, req.user);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or you do not have access to it',
      });
    }

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/tasks/:id
export const editTask = async (req, res, next) => {
  try {
    const { projectId, title, status, priority } = req.body;

    if (
      title !== undefined &&
      (typeof title !== 'string' || !title.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: 'Task title must be a non-empty string',
      });
    }

    if (
      projectId !== undefined &&
      (
        !Number.isInteger(Number(projectId)) ||
        Number(projectId) <= 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID',
      });
    }

    if (status !== undefined && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task status',
      });
    }

    if (priority !== undefined && !validPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task priority',
      });
    }

    const task = await updateTask(
      req.params.id,
      req.body,
      req.user
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task or project not found, or you do not have access',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/tasks/:id
export const removeTask = async (req, res, next) => {
  try {
    const task = await deleteTask(req.params.id, req.user);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};