import {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} from '../services/project.service.js';

// GET /api/projects
export const getProjects = async (req, res, next) => {
  try {
    const projects = await getAllProjects(req.user);

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/projects/:id
export const getProject = async (req, res, next) => {
  try {
    const project = await getProjectById(req.params.id, req.user);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/projects
export const addProject = async (req, res, next) => {
  try {
    const { clientId, name } = req.body;

    if (
      clientId === undefined ||
      clientId === null ||
      clientId === '' ||
      !Number.isInteger(Number(clientId)) ||
      Number(clientId) <= 0 ||
      typeof name !== 'string' ||
      !name.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'A valid Client ID and project name are required',
      });
    }

    const project = await createProject(req.body, req.user);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Client not found or you do not have access to this client',
      });
    }

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/projects/:id
export const editProject = async (req, res, next) => {
  try {
    if (
      req.body.name !== undefined &&
      (typeof req.body.name !== 'string' || !req.body.name.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: 'Project name must be a non-empty string',
      });
    }

    if (
      req.body.clientId !== undefined &&
      (
        !Number.isInteger(Number(req.body.clientId)) ||
        Number(req.body.clientId) <= 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'A valid Client ID is required',
      });
    }

    const project = await updateProject(
      req.params.id,
      req.body,
      req.user
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project or client not found, or you do not have access',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/projects/:id
export const removeProject = async (req, res, next) => {
  try {
    const project = await deleteProject(req.params.id, req.user);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Project deleted successfully',
      data: project,
    });
  } catch (error) {
    next(error);
  }
};