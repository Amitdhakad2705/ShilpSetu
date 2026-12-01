import User from '../models/User.js';
import ArtisanProfile from '../models/ArtisanProfile.js';
import { sendTokenResponse } from '../utils/jwt.js';

// @desc    Register a Customer or Artisan account
// @route   POST /api/v1/auth/register
// @access  Public
export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, role, craftTypes, bio, city, state, experienceYears } = req.body;

    // Security check: Never allow admin registration from public endpoints
    if (role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Security Violation: Administrator accounts cannot be created via public registration.',
      });
    }

    const assignedRole = role === 'artisan' ? 'artisan' : 'customer';

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: `An account with email '${email}' already exists. Please log in or use another email.`,
      });
    }

    // Hash password
    const passwordHash = await User.hashPassword(password);

    // Create user
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone || '',
      passwordHash,
      role: assignedRole,
      accountStatus: 'active',
    });

    // If registering as an artisan, initialize artisan profile
    if (assignedRole === 'artisan') {
      await ArtisanProfile.create({
        userId: user._id,
        displayName: name.trim(),
        bio: bio || 'Traditional artisan dedicated to preserving Indian heritage crafts.',
        craftTypes: craftTypes && craftTypes.length > 0 ? craftTypes : ['Handicrafts'],
        location: {
          city: city || 'Local Hub',
          state: state || 'India',
        },
        experienceYears: Number(experienceYears) || 1,
        verificationStatus: 'pending', // Requires admin verification
      });
    }

    return sendTokenResponse(user, 201, res, 'Registration successful! Welcome to ShilpSetu.');
  } catch (error) {
    next(error);
  }
};

// @desc    Login user & get token
// @route   POST /api/v1/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { email, password, demoRole } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    // Find user with passwordHash included
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please check your email and password.',
      });
    }

    // Compare password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please check your email and password.',
      });
    }

    if (user.accountStatus !== 'active') {
      return res.status(403).json({
        success: false,
        message: `Your account is ${user.accountStatus}. Please contact support.`,
      });
    }

    // Keep the seeded Buyer demo account strictly as a pure customer when used from Buyer Quick Fill
    if (demoRole === 'customer' && user.email === 'ananya.verma@gmail.com' && user.role !== 'customer') {
      user.role = 'customer';
    }

    // Update last login timestamp
    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });

    return sendTokenResponse(user, 200, res, `Welcome back, ${user.name}!`);
  } catch (error) {
    next(error);
  }
};

// @desc    Log user out / clear cookie
// @route   POST /api/v1/auth/logout
// @access  Public
export const logout = async (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};

// @desc    Get current logged in user & profile
// @route   GET /api/v1/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    let artisanProfile = null;

    if (user.role === 'artisan') {
      artisanProfile = await ArtisanProfile.findOne({ userId: user._id });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        accountStatus: user.accountStatus,
        avatar: user.avatar,
        createdAt: user.createdAt,
      },
      artisanProfile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile (DP, name, email, phone, optional password)
// @route   PATCH /api/v1/users/me
// @access  Private
export const updateMe = async (req, res, next) => {
  try {
    const { name, email, phone, avatar, currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user.id).select('+passwordHash');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      });
    }

    if (name !== undefined && name.trim()) {
      user.name = name.trim();
    }

    if (phone !== undefined) {
      user.phone = phone.trim();
    }

    if (avatar !== undefined) {
      user.avatar = avatar;
    }

    if (email !== undefined && email.trim()) {
      const normalizedEmail = email.toLowerCase().trim();
      if (normalizedEmail !== user.email) {
        const duplicate = await User.findOne({
          email: normalizedEmail,
          _id: { $ne: user._id },
        });
        if (duplicate) {
          return res.status(409).json({
            success: false,
            message: 'This email address is already registered to another account.',
          });
        }
        user.email = normalizedEmail;
      }
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: 'Please enter your current password to set a new password.',
        });
      }
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Current password is incorrect.',
        });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'New password must be at least 6 characters long.',
        });
      }
      user.passwordHash = await User.hashPassword(newPassword);
    }

    await user.save();

    let artisanProfile = null;
    if (user.role === 'artisan') {
      if (avatar !== undefined) {
        artisanProfile = await ArtisanProfile.findOneAndUpdate(
          { userId: user._id },
          { 'profileImage.url': avatar || '' },
          { new: true }
        );
      } else {
        artisanProfile = await ArtisanProfile.findOne({ userId: user._id });
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        accountStatus: user.accountStatus,
        avatar: user.avatar,
        createdAt: user.createdAt,
      },
      artisanProfile,
    });
  } catch (error) {
    next(error);
  }
};
