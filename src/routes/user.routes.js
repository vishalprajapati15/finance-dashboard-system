import express from 'express';
import {
  getAllUsers,
  getUserById,
  updateUserRole,
  updateUserStatus,
  getMe,
} from '../controllers/user.controllers.js';
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  updateRoleSchema,
  updateStatusSchema,
} from '../validators/user.validators.js';

const userRouter = express.Router();

userRouter.use(authMiddleware);

userRouter.get('/me', getMe);
userRouter.get('/', requireRole('admin'), getAllUsers);
userRouter.get('/:id', requireRole('admin'), getUserById);
userRouter.patch(
  '/:id/role',
  requireRole('admin'),
  validate(updateRoleSchema),
  updateUserRole,
);
userRouter.patch(
  '/:id/status',
  requireRole('admin'),
  validate(updateStatusSchema),
  updateUserStatus,
);

export default userRouter;
