
import { apiRequest } from './api.js';

export const getDashboardAnalytics = async () => {
  return apiRequest('/api/analytics/dashboard');
};
