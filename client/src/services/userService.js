
import { apiRequest } from './api';

// Fetch users with search, filters and pagination.
export const getUsers = async (params = {}) => {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.append(key, value);
    }
  });

  const queryString = query.toString();

  return apiRequest(
    `/api/users${queryString ? `?${queryString}` : ''}`
  );
};

// Fetch a single user.
export const getUserById = async (id) => {
  return apiRequest(`/api/users/${id}`);
};

// Change a user's role.
export const updateUserRole = async (id, role) => {
  return apiRequest(`/api/users/${id}/role`, {
    method: 'PATCH',
    body: { role },
  });
};

// Activate or deactivate a user.
export const updateUserStatus = async (id, is_active) => {
  return apiRequest(`/api/users/${id}/status`, {
    method: 'PATCH',
    body: { is_active },
  });
};


// Soft-delete a user.
export const deleteUser = async (id) => {
  return apiRequest(`/api/users/${id}`, {
    method: 'DELETE',
  });
};