import User from '../models/user.model.js';
import jwt from 'jsonwebtoken';
import TokenBlackList from '../models/blackList.model.js';

// Base authentication - verifies JWT and attaches user to req
export const authMiddleware = async (req, res, next) => {
  const token = req.cookies.token || req.header('Authorization')?.split(' ')[1];
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: please login to access this resource',
    });
  }

  try {
    const isBlackListed = await TokenBlackList.findOne({ token });
    if (isBlackListed) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: session expired, please login again',
      });
    }

    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decodedToken.userId);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: user account is inactive or not found',
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res
      .status(401)
      .json({ success: false, message: 'Unauthorized: invalid token' });
  }
};

// Role-based access control factory
// Usage: requireRole("admin") or requireRole("analyst", "admin")
export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res
        .status(401)
        .json({ success: false, message: 'Unauthorized: not authenticated' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: requires role '${roles.join(' or ')}', your role is '${req.user.role}'`,
      });
    }
    return next();
  };
};

// Kept for backward compatibility with existing transaction routes
export const systemUserAuthMiddleware = async (req, res, next) => {
  const token = req.cookies.token || req.header('Authorization')?.split(' ')[1];
  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: 'Unauthorized: please login' });
  }
  try {
    const isBlackListed = await TokenBlackList.findOne({ token });
    if (isBlackListed) {
      return res
        .status(401)
        .json({ success: false, message: 'Unauthorized: session expired' });
    }
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decodedToken.userId).select('+systemUser');
    if (!user?.systemUser) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: system user access required',
      });
    }
    req.user = user;
    return next();
  } catch (error) {
    return res
      .status(401)
      .json({ success: false, message: 'Unauthorized: invalid token' });
  }
};
