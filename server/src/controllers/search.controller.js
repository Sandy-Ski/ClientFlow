
import { globalSearch as searchRecords } from '../services/search.service.js';

export const globalSearch = async (req, res, next) => {
  try {
    const query = req.query.q?.trim();

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required.',
      });
    }

    if (query.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Search query must contain at least 2 characters.',
      });
    }

    if (query.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Search query cannot exceed 100 characters.',
      });
    }

    const data = await searchRecords(query, req.user);

    const totalResults =
      data.clients.length +
      data.projects.length +
      data.tasks.length;

    return res.status(200).json({
      success: true,
      query,
      totalResults,
      data,
    });
  } catch (error) {
    next(error);
  }
};
