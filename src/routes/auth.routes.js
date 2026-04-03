import express from 'express';
import {
  userLoginController,
  userLogoutController,
  userRegisterController,
} from '../controllers/auth.controllers.js';
import { validate } from '../middleware/validate.middleware.js';
import { registerSchema, loginSchema } from '../validators/auth.validators.js';

const authRouter = express.Router();

authRouter.post('/register', validate(registerSchema), userRegisterController);
authRouter.post('/login', validate(loginSchema), userLoginController);
authRouter.post('/logout', userLogoutController);

export default authRouter;
