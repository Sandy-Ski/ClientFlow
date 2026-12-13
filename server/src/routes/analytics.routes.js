
import express from 'express';
import { fetchDashboardAnalytics } from '../controllers/analytics.controller.js';

const router = express.Router();

router.get('/dashboard', fetchDashboardAnalytics);

export default router;
