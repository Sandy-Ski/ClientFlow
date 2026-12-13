
import { apiRequest } from './api';

// Get all accessible tasks
export const getTasks = async () => {
  return apiRequest('/api/tasks');
};

// Get one task by ID
export const getTaskById = async (id) => {
  return apiRequest(`/api/tasks/${id}`);
};

// Get tasks belonging to a project
export const getProjectTasks = async (projectId) => {
  return apiRequest(`/api/tasks/project/${projectId}`);
};

// Create a task
export const createTask = async (taskData) => {
  return apiRequest('/api/tasks', {
    method: 'POST',
    body: taskData,
  });
};

// Update a task
export const updateTask = async (id, taskData) => {
  return apiRequest(`/api/tasks/${id}`, {
    method: 'PUT',
    body: taskData,
  });
};

// Delete a task
export const deleteTask = async (id) => {
  return apiRequest(`/api/tasks/${id}`, {
    method: 'DELETE',
  });
};
