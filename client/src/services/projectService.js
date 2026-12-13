
import { apiRequest } from './api';

export const getProjects = async () => {
  return apiRequest('/api/projects');
};

export const getProjectById = async (id) => {
  return apiRequest(`/api/projects/${id}`);
};

export const createProject = async (projectData) => {
  return apiRequest('/api/projects', {
    method: 'POST',
    body: projectData,
  });
};

export const updateProject = async (id, projectData) => {
  return apiRequest(`/api/projects/${id}`, {
    method: 'PUT',
    body: projectData,
  });
};

export const deleteProject = async (id) => {
  return apiRequest(`/api/projects/${id}`, {
    method: 'DELETE',
  });
};
