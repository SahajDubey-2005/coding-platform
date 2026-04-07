import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { generateToken } from '../config/jwt.js';
import { User } from '../models/index.js';
import { validateEmail, validatePassword, validateUsername } from '../middlewares/validation.js';
import { sendOtpEmail } from '../utils/mailer.js';

const OTP_EXPIRY_MINUTES = 10;
const SALT_ROUNDS = 10;

/**
 * Generate a 6-digit OTP
 */
function generateOtp() {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, '0');
}

/**
 * Signup: create user with OTP, send email. No JWT until verify-otp.
 */
export const signup = async (req, res) => {
  try {
    const { username, email, password, confirmPassword } = req.body;

    if (!validateUsername(username)) {
      return res.status(400).json({
        success: false,
        message: 'Username must be 3-20 characters, alphanumeric and underscore only',
      });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format',
      });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters with uppercase, lowercase, and numbers',
      });
    }

    if (confirmPassword != null && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match',
      });
    }

    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered',
      });
    }

    const existingUsername = await User.findByUsername(username);
    if (existingUsername) {
      return res.status(409).json({
        success: false,
        message: 'Username already taken',
      });
    }

    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
    const otp = generateOtp();
    const otp_expiry = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    const userId = await User.create({
      username,
      email,
      password_hash,
      display_name: username,
      otp,
      otp_expiry,
    });

    await sendOtpEmail(email, otp);

    res.status(201).json({
      success: true,
      message: 'Verification code sent to your email. Please verify to complete signup.',
      data: {
        userId,
        email,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Signup failed',
    });
  }
};

/**
 * Verify OTP: validate code, set is_verified, clear OTP, return JWT (7d).
 */
export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp || typeof otp !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP are required',
      });
    }

    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired verification code',
      });
    }

    if (user.otp === null || user.otp !== otp.trim()) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired verification code',
      });
    }

    const now = new Date();
    if (user.otp_expiry === null || new Date(user.otp_expiry) < now) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired verification code',
      });
    }

    await User.setVerifiedAndClearOtp(user.id);

    const token = generateToken({
      id: user.id,
      email: user.email,
      username: user.username,
    });

    res.status(200).json({
      success: true,
      message: 'Email verified successfully',
      data: {
        token,
      },
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Verification failed',
    });
  }
};




export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("Login request:", { email, password });

    // ✅ Check input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    // ✅ Fetch user
    const user = await User.findByEmail(email);
    console.log("User from DB:", user);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // ✅ TEMP FIX (skip verification if needed)
    if (!user.is_verified) {
      console.log("User not verified");
      return res.status(403).json({
        success: false,
        message: 'Please verify your email before logging in.',
      });
    }

    // ✅ Password check
// 🔐 Compare password with hashed password from DB
const isPasswordValid = await bcrypt.compare(
  password,
  user.password
);

// Debug (optional)
console.log("Entered password:", password);
console.log("Stored hash:", user.password);
console.log("Password match:", isPasswordValid);

// ❌ If password incorrect
if (!isPasswordValid) {
  return res.status(401).json({
    success: false,
    message: 'Invalid email or password',
  });
}
    // ✅ Generate token
    const token = generateToken({
      id: user.id,
      email: user.email,
      username: user.username,
    });

    // ✅ Success response
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        userId: user.id,
        username: user.username,
        email: user.email,
        displayName: user.display_name,
        avatarUrl: user.avatar_url,
        rating: user.rating,
        problemsSolved: user.problems_solved,
        token,
      },
    });

  } catch (error) {
    console.error('Login error:', error);

    return res.status(500).json({
      success: false,
      message: 'Login failed',
    });
  }
};



/**
 * Get current user profile
 */
export const getProfile = async (req, res) => {
  try {
    const userId = req.userId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        displayName: user.display_name,
        avatarUrl: user.avatar_url,
        bio: user.bio,
        rating: user.rating,
        rank: user.rank,
        problemsSolved: user.problems_solved,
        submissionCount: user.submission_count,
        createdAt: user.created_at,
      },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile',
      error: error.message,
    });
  }
};

/**
 * Update user profile
 */
export const updateProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const { displayName, bio, avatarUrl } = req.body;

    const updateData = {};
    if (displayName) updateData.display_name = displayName;
    if (bio) updateData.bio = bio;
    if (avatarUrl) updateData.avatar_url = avatarUrl;

    const updatedUser = await User.update(userId, updateData);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        id: updatedUser.id,
        username: updatedUser.username,
        displayName: updatedUser.display_name,
        bio: updatedUser.bio,
        avatarUrl: updatedUser.avatar_url,
      },
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message,
    });
  }
};

/**
 * Get user leaderboard
 */
export const getLeaderboard = async (req, res) => {
  try {
    const { limit = 100, offset = 0 } = req.query;

    const leaderboard = await User.getLeaderboard(
      Math.min(parseInt(limit), 500),
      Math.min(parseInt(offset), 10000)
    );

    res.json({
      success: true,
      data: leaderboard.map((user, index) => ({
        rank: parseInt(offset) + index + 1,
        userId: user.id,
        username: user.username,
        displayName: user.display_name,
        avatarUrl: user.avatar_url,
        rating: user.rating,
        problemsSolved: user.problems_solved,
      })),
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leaderboard',
      error: error.message,
    });
  }
};
