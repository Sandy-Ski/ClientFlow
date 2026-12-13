
import { apiRequest } from './api.js';

export const getNotifications = (limit = 20, offset = 0) => {
  return apiRequest(
    `/api/notifications?limit=${limit}&offset=${offset}`
  );
};

export const markNotificationAsRead = (id) => {
  return apiRequest(`/api/notifications/${id}/read`, {
    method: 'PATCH',
  });
};

export const markAllNotificationsAsRead = () => {
  return apiRequest('/api/notifications/read-all', {
    method: 'PATCH',
  });
};

export const deleteNotification = (id) => {
  return apiRequest(`/api/notifications/${id}`, {
    method: 'DELETE',
  });
};
