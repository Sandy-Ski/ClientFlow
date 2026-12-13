
import { getDashboardAnalytics } from '../services/analytics.service.js';

export const fetchDashboardAnalytics = async (req, res, next) => {
  try {
    const analytics = await getDashboardAnalytics(req.user);

    return res.status(200).json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    next(error);
  }
};
