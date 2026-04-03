import express from 'express';
import {
  getDashboardSummary,
  getMonthlyTrends,
  getCategoryBreakdown,
} from '../controllers/dashboard.controllers.js';
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';

const dashboardRouter = express.Router();

dashboardRouter.use(authMiddleware);
dashboardRouter.use(requireRole('analyst', 'admin'));

dashboardRouter.get('/summary', getDashboardSummary);
dashboardRouter.get('/trends', getMonthlyTrends);
dashboardRouter.get('/category-breakdown', getCategoryBreakdown);

export default dashboardRouter;
