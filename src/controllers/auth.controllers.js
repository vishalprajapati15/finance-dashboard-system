import User from '../models/user.model.js';
import jwt from 'jsonwebtoken';
import { sendRegistrationEmail } from '../services/email.service.js';
import TokenBlackList from '../models/blackList.model.js';

const generateToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '4d' });

const setTokenCookie = (res, token) => {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 4 * 24 * 60 * 60 * 1000,
  });
};

export const userRegisterController = async (req, res) => {
  try {
    const { email, name, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'User already exists with this email',
      });
    }

    const newUser = await User.create({ email, name, password });
    const token = generateToken(newUser._id);
    setTokenCookie(res, token);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        _id: newUser._id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
      },
    });

    // Fire and forget
    sendRegistrationEmail(newUser.email, newUser.name).catch(console.error);
  } catch (error) {
    console.error('Error during registration: ', error);
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error' });
  }
};

export const userLoginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated, contact an admin',
      });
    }

    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      return res
        .status(401)
        .json({ success: false, message: 'Invalid email or password' });
    }

    const token = generateToken(user._id);
    setTokenCookie(res, token);

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      token,
      user: {
        _id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error' });
  }
};

export const userLogoutController = async (req, res) => {
  try {
    const token =
      req.cookies.token || req.header('Authorization')?.split(' ')[1];
    if (!token) {
      return res
        .status(200)
        .json({ success: true, message: 'Already logged out' });
    }
    res.clearCookie('token');
    await TokenBlackList.create({ token });
    return res
      .status(200)
      .json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error' });
  }
};
