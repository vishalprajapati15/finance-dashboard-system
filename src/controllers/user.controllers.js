import User from '../models/user.model.js';

// GET /api/users — admin only
export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, isActive } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-__v')
        .skip(skip)
        .limit(Number(limit))
        .sort({ createdAt: -1 }),
      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: users,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error' });
  }
};

// GET /api/users/:id — admin only
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-__v');
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: 'User not found' });
    return res.status(200).json({ success: true, data: user });
  } catch (error) {
    if (error.name === 'CastError') {
      return res
        .status(400)
        .json({ success: false, message: 'Invalid user ID format' });
    }
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error' });
  }
};

// PATCH /api/users/:id/role — admin only
export const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body; // Zod validated

    // Prevent admin from changing their own role
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Admins cannot change their own role',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { returnDocument: 'after', runValidators: true },
    ).select('-__v');

    if (!user)
      return res
        .status(404)
        .json({ success: false, message: 'User not found' });

    return res.status(200).json({
      success: true,
      message: 'Role updated successfully',
      data: user,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error' });
  }
};

// PATCH /api/users/:id/status — admin only
export const updateUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body; // Zod validated

    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Admins cannot deactivate themselves',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { returnDocument: 'after', runValidators: true },
    ).select('-__v');

    if (!user)
      return res
        .status(404)
        .json({ success: false, message: 'User not found' });

    return res.status(200).json({
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: user,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error' });
  }
};

// GET /api/users/me — any authenticated user
export const getMe = async (req, res) => {
  try {
    return res.status(200).json({ success: true, data: req.user });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error' });
  }
};
