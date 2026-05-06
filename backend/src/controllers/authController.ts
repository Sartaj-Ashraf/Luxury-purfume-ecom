import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { User } from '../models';
import { sendEmail } from '../config/email';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../config/logger';

const generateToken = (id: string): string => {
  return jwt.sign({ id }, process.env.JWT_SECRET as string, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

const generateRefreshToken = (id: string): string => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET as string, {
    expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d'
  });
};

const sendTokenResponse = (user: any, statusCode: number, res: Response) => {
  const token = generateToken(user._id.toString());
  const refreshToken = generateRefreshToken(user._id.toString());

  res.status(statusCode).json({
    success: true,
    token,
    refreshToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      isEmailVerified: user.isEmailVerified
    }
  });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, error: 'User already exists' });
    }

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    const user = await User.create({
      name,
      email,
      password,
      emailVerificationToken: verificationToken,
      emailVerificationExpires: verificationExpires
    });

    // Send verification email
    const verificationUrl = `${process.env.CLIENT_URL}/verify-email?token=${verificationToken}`;

    await sendEmail({
      to: email,
      subject: 'Verify Your Email - Luxury Perfume',
      html: `
        <div style="font-family: 'Georgia', serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #d4af37; padding: 40px; border: 1px solid #d4af37;">
          <h1 style="text-align: center; color: #d4af37; font-weight: 300; letter-spacing: 3px; margin-bottom: 30px;">LUXURY PERFUME</h1>
          <h2 style="color: #fff; font-weight: 300;">Welcome, ${name}</h2>
          <p style="color: #ccc; line-height: 1.8;">Thank you for joining our exclusive fragrance community. Please verify your email address to complete your registration.</p>
          <div style="text-align: center; margin: 40px 0;">
            <a href="${verificationUrl}" style="background: #d4af37; color: #0a0a0a; padding: 15px 40px; text-decoration: none; font-weight: bold; letter-spacing: 2px; display: inline-block;">VERIFY EMAIL</a>
          </div>
          <p style="color: #888; font-size: 12px; text-align: center;">This link expires in 24 hours. If you didn't create this account, please ignore this email.</p>
        </div>
      `
    });

    sendTokenResponse(user, 201, res);
  } catch (error: any) {
    logger.error('Register error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    sendTokenResponse(user, 200, res);
  } catch (error: any) {
    logger.error('Login error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Verify email
// @route   GET /api/auth/verify-email/:token
// @access  Public
export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;

    const user = await User.findOne({
      emailVerificationToken: token,
      emailVerificationExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ success: false, error: 'Invalid or expired token' });
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    res.status(200).json({ success: true, message: 'Email verified successfully' });
  } catch (error: any) {
    logger.error('Verify email error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Resend verification email
// @route   POST /api/auth/resend-verification
// @access  Public
export const resendVerification = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({ success: false, error: 'Email already verified' });
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    user.emailVerificationToken = verificationToken;
    user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();

    const verificationUrl = `${process.env.CLIENT_URL}/verify-email?token=${verificationToken}`;

    await sendEmail({
      to: email,
      subject: 'Verify Your Email - Luxury Perfume',
      html: `
        <div style="font-family: 'Georgia', serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #d4af37; padding: 40px; border: 1px solid #d4af37;">
          <h1 style="text-align: center; color: #d4af37; font-weight: 300; letter-spacing: 3px;">LUXURY PERFUME</h1>
          <p style="color: #ccc;">Please verify your email address:</p>
          <div style="text-align: center; margin: 40px 0;">
            <a href="${verificationUrl}" style="background: #d4af37; color: #0a0a0a; padding: 15px 40px; text-decoration: none; font-weight: bold;">VERIFY EMAIL</a>
          </div>
        </div>
      `
    });

    res.status(200).json({ success: true, message: 'Verification email sent' });
  } catch (error: any) {
    logger.error('Resend verification error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
    await user.save();

    const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;

    await sendEmail({
      to: email,
      subject: 'Password Reset - Luxury Perfume',
      html: `
        <div style="font-family: 'Georgia', serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #d4af37; padding: 40px; border: 1px solid #d4af37;">
          <h1 style="text-align: center; color: #d4af37; font-weight: 300; letter-spacing: 3px;">LUXURY PERFUME</h1>
          <p style="color: #ccc;">You requested a password reset. Click the link below to reset your password:</p>
          <div style="text-align: center; margin: 40px 0;">
            <a href="${resetUrl}" style="background: #d4af37; color: #0a0a0a; padding: 15px 40px; text-decoration: none; font-weight: bold;">RESET PASSWORD</a>
          </div>
          <p style="color: #888; font-size: 12px;">This link expires in 30 minutes.</p>
        </div>
      `
    });

    res.status(200).json({ success: true, message: 'Password reset email sent' });
  } catch (error: any) {
    logger.error('Forgot password error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Reset password
// @route   PUT /api/auth/reset-password/:token
// @access  Public
export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ success: false, error: 'Invalid or expired token' });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.status(200).json({ success: true, message: 'Password reset successful' });
  } catch (error: any) {
    logger.error('Reset password error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist', 'name price images slug discountPrice');
    res.status(200).json({ success: true, data: user });
  } catch (error: any) {
    logger.error('Get me error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { name, phone, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, avatar },
      { new: true, runValidators: true }
    );
    res.status(200).json({ success: true, data: user });
  } catch (error: any) {
    logger.error('Update profile error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Refresh token
// @route   POST /api/auth/refresh
// @access  Public
export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(401).json({ success: false, error: 'No refresh token' });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET as string) as any;
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid refresh token' });
    }

    const token = generateToken(user._id.toString());
    const newRefreshToken = generateRefreshToken(user._id.toString());

    res.status(200).json({
      success: true,
      token,
      refreshToken: newRefreshToken
    });
  } catch (error: any) {
    logger.error('Refresh token error:', error);
    res.status(401).json({ success: false, error: 'Invalid refresh token' });
  }
};

// @desc    Google OAuth callback
// @route   POST /api/auth/google
// @access  Public
export const googleAuth = async (req: Request, res: Response) => {
  try {
    const { googleId, email, name, avatar } = req.body;

    let user = await User.findOne({ googleId });

    if (!user) {
      user = await User.findOne({ email });
      if (user) {
        user.googleId = googleId;
        if (avatar) user.avatar = avatar;
        await user.save();
      } else {
        user = await User.create({
          name,
          email,
          googleId,
          avatar,
          isEmailVerified: true
        });
      }
    }

    sendTokenResponse(user, 200, res);
  } catch (error: any) {
    logger.error('Google auth error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Logout
// @route   POST /api/auth/logout
// @access  Private
export const logout = async (req: Request, res: Response) => {
  res.status(200).json({ success: true, message: 'Logged out successfully' });
};
