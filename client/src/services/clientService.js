
import { apiRequest } from './api';

// Fetch all clients belonging to the authenticated user.
// Admin users receive all clients.
export const getClients = async () => {
  return apiRequest('/api/clients');
};

// Fetch one client by ID.
export const getClientById = async (id) => {
  return apiRequest(`/api/clients/${id}`);
};

// Create a new client.
export const createClient = async (clientData) => {
  return apiRequest('/api/clients', {
    method: 'POST',
    body: clientData,
  });
};

// Update an existing client.
export const updateClient = async (id, clientData) => {
  return apiRequest(`/api/clients/${id}`, {
    method: 'PUT',
    body: clientData,
  });
};

// Delete a client.
export const deleteClient = async (id) => {
  return apiRequest(`/api/clients/${id}`, {
    method: 'DELETE',
  });
};
