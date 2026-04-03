import express from 'express';
import {
  createRecord,
  getRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
} from '../controllers/financialRecord.controllers.js';
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createRecordSchema,
  updateRecordSchema,
  filterQuerySchema,
} from '../validators/financialRecord.validators.js';

const recordRouter = express.Router();

recordRouter.use(authMiddleware);

// Viewer, analyst, admin can read
recordRouter.get(
  '/',
  requireRole('viewer', 'analyst', 'admin'),
  validate(filterQuerySchema, 'query'),
  getRecords,
);
recordRouter.get(
  '/:id',
  requireRole('viewer', 'analyst', 'admin'),
  getRecordById,
);

// Admin only for writes
recordRouter.post(
  '/',
  requireRole('admin'),
  validate(createRecordSchema),
  createRecord,
);
recordRouter.patch(
  '/:id',
  requireRole('admin'),
  validate(updateRecordSchema),
  updateRecord,
);
recordRouter.delete('/:id', requireRole('admin'), deleteRecord);

export default recordRouter;
