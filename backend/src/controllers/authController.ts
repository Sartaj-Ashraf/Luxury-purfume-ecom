import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { User } from "../models";
import { sendEmail } from "../config/email";
import { AuthRequest } from "../middleware/auth";
import { logger } from "../config/logger";

const generateToken = (id: string): string => {
  return jwt.sign({ id }, process.env.JWT_SECRET as string, {
    expiresIn: process.env.JWT_EXPIRE || "7d",
  });
};

const generateRefreshToken = (id: string): string => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET as string, {
    expiresIn: process.env.JWT_REFRESH_EXPIRE || "30d",
  });
};

const sendTokenResponse = (user: any, statusCode: number, res: Response) => {
  const token = generateToken(user._id.toString());
  const refreshToken = generateRefreshToken(user._id.toString());

  // Set HTTP-only cookie for refresh token
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    path: "/",
  });

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      isEmailVerified: user.isEmailVerified,
    },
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
      return res
        .status(400)
        .json({ success: false, error: "User already exists" });
    }

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    console.log("OTP:", otp);
    // Send OTP email
    await sendEmail({
      to: email,
      subject: "Verify Your Email - Heaven's Aroma OTP",
      html: `
        <div style="font-family: 'Georgia', serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #d4af37; padding: 40px; border: 1px solid #d4af37;">
          <h1 style="text-align: center; color: #d4af37; font-weight: 300; letter-spacing: 3px; margin-bottom: 30px;">Heaven's Aroma</h1>
          <h2 style="color: #fff; font-weight: 300;">Welcome, ${name}</h2>
          <p style="color: #ccc; line-height: 1.8;">Thank you for joining our exclusive fragrance community. Please use the OTP below to verify your email address.</p>
          <div style="text-align: center; margin: 40px 0;">
            <div style="background: #d4af37; color: #0a0a0a; padding: 20px; font-size: 24px; font-weight: bold; letter-spacing: 5px; display: inline-block; border-radius: 8px;">${otp}</div>
          </div>
          <p style="color: #888; font-size: 12px; text-align: center;">This OTP expires in 10 minutes. If you didn't create this account, please ignore this email.</p>
        </div>
      `,
    });
    console.log("after mail body")

    const user = await User.create({
      name,
      email,
      password,
      emailVerificationOtp: otp,
      emailVerificationOtpExpires: otpExpires,
      lastOtpSent: new Date(),
    });

    res.status(201).json({
      success: true,
      message:
        "Registration successful. Please check your email for OTP verification.",
      requiresVerification: true,
      email: email,
    });
  } catch (error: any) {
    logger.error("Register error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res
        .status(401)
        .json({ success: false, error: "Invalid credentials" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, error: "Invalid credentials" });
    }

    // Check if email is verified
    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        error: "Please verify your email before logging in",
        requiresVerification: true,
        email: email,
      });
    }

    sendTokenResponse(user, 200, res);
  } catch (error: any) {
    logger.error("Login error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Verify email with OTP
// @route   POST /api/auth/verify-otp
// @access  Public
export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({
      email,
      emailVerificationOtp: otp,
      emailVerificationOtpExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res
        .status(400)
        .json({ success: false, error: "Invalid or expired OTP" });
    }

    user.isEmailVerified = true;
    user.emailVerificationOtp = undefined;
    user.emailVerificationOtpExpires = undefined;
    user.emailVerificationAttempts = 0;
    await user.save();

    sendTokenResponse(user, 200, res);
  } catch (error: any) {
    logger.error("OTP verification error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Resend OTP
// @route   POST /api/auth/resend-otp
// @access  Public
export const resendOtp = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    // Check rate limiting (can only resend OTP once per minute)
    const now = new Date();
    const lastSent = user.lastOtpSent;
    if (lastSent && now.getTime() - lastSent.getTime() < 60000) {
      return res.status(429).json({
        success: false,
        error: "Please wait before requesting another OTP",
        retryAfter: Math.ceil(
          (60000 - (now.getTime() - lastSent.getTime())) / 1000,
        ),
      });
    }

    // Check if user is already verified
    if (user.isEmailVerified) {
      return res
        .status(400)
        .json({ success: false, error: "Email is already verified" });
    }

    // Generate new OTP
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    user.emailVerificationOtp = newOtp;
    user.emailVerificationOtpExpires = otpExpires;
    user.lastOtpSent = now;
    user.emailVerificationAttempts = (user.emailVerificationAttempts || 0) + 1;

    // Prevent too many attempts
    if (user.emailVerificationAttempts > 5) {
      return res.status(429).json({
        success: false,
        error:
          "Too many OTP requests. Please try again later or contact support.",
      });
    }

    await user.save();

    // Send OTP email
    await sendEmail({
      to: email,
      subject: "Verify Your Email - Heaven's Aroma OTP",
      html: `
        <div style="font-family: 'Georgia', serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #d4af37; padding: 40px; border: 1px solid #d4af37;">
          <h1 style="text-align: center; color: #d4af37; font-weight: 300; letter-spacing: 3px; margin-bottom: 30px;">Heaven's Aroma</h1>
          <h2 style="color: #fff; font-weight: 300;">Email Verification</h2>
          <p style="color: #ccc; line-height: 1.8;">Please use the OTP below to verify your email address.</p>
          <div style="text-align: center; margin: 40px 0;">
            <div style="background: #d4af37; color: #0a0a0a; padding: 20px; font-size: 24px; font-weight: bold; letter-spacing: 5px; display: inline-block; border-radius: 8px;">${newOtp}</div>
          </div>
          <p style="color: #888; font-size: 12px; text-align: center;">This OTP expires in 10 minutes. If you didn't request this OTP, please ignore this email.</p>
        </div>
      `,
    });

    res.status(200).json({
      success: true,
      message: "OTP sent successfully",
      attemptsRemaining: 5 - user.emailVerificationAttempts,
    });
  } catch (error: any) {
    logger.error("Resend OTP error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    res.status(200).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        isEmailVerified: user.isEmailVerified,
      },
    });
  } catch (error: any) {
    logger.error("Get user error:", error);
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
      return res.status(404).json({ success: false, error: "User not found" });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
    await user.save();

    const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;

    await sendEmail({
      to: email,
      subject: "Password Reset - Heaven's Aroma",
      html: `
        <div style="font-family: 'Georgia', serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #d4af37; padding: 40px; border: 1px solid #d4af37;">
          <h1 style="text-align: center; color: #d4af37; font-weight: 300; letter-spacing: 3px;">Heaven's Aroma</h1>
          <p style="color: #ccc;">You requested a password reset. Click the link below to reset your password:</p>
          <div style="text-align: center; margin: 40px 0;">
            <a href="${resetUrl}" style="background: #d4af37; color: #0a0a0a; padding: 15px 40px; text-decoration: none; font-weight: bold;">RESET PASSWORD</a>
          </div>
          <p style="color: #888; font-size: 12px;">This link expires in 30 minutes.</p>
        </div>
      `,
    });

    res
      .status(200)
      .json({ success: true, message: "Password reset email sent" });
  } catch (error: any) {
    logger.error("Forgot password error:", error);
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

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res
        .status(400)
        .json({ success: false, error: "Invalid or expired token" });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res
      .status(200)
      .json({ success: true, message: "Password reset successful" });
  } catch (error: any) {
    logger.error("Reset password error:", error);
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
      { new: true, runValidators: true },
    );
    res.status(200).json({ success: true, data: user });
  } catch (error: any) {
    logger.error("Update profile error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Refresh token
// @route   POST /api/auth/refresh
// @access  Public
export const refreshToken = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      return res
        .status(401)
        .json({ success: false, error: "No refresh token" });
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET as string,
    ) as any;
    const user = await User.findById(decoded.id);

    if (!user) {
      return res
        .status(401)
        .json({ success: false, error: "Invalid refresh token" });
    }

    const token = generateToken(user._id.toString());
    const newRefreshToken = generateRefreshToken(user._id.toString());

    // Set new HTTP-only cookie for refresh token
    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      path: "/",
    });

    res.status(200).json({
      success: true,
      token,
    });
  } catch (error: any) {
    logger.error("Refresh token error:", error);
    res.status(401).json({ success: false, error: "Invalid refresh token" });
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
          isEmailVerified: true,
        });
      }
    }

    sendTokenResponse(user, 200, res);
  } catch (error: any) {
    logger.error("Google auth error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Logout
// @route   POST /api/auth/logout
// @access  Private
export const logout = async (req: Request, res: Response) => {
  // Clear the HTTP-only refresh token cookie
  res.cookie("refreshToken", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 0,
    path: "/",
  });

  res.status(200).json({ success: true, message: "Logged out successfully" });
};
