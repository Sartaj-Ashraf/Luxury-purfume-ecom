import { Router } from 'express';
import {
  register,
  login,
  verifyOtp,
  resendOtp,
  forgotPassword,
  resetPassword,
  getMe,
  updateProfile,
  refreshToken,
  googleAuth,
  logout
} from '../controllers/authController';
import { protect } from '../middleware/auth';
import { validateRegister, validateLogin } from '../middleware/validator';
import { authLimiter } from '../middleware/rateLimit';

const router = Router();

router.post('/register', authLimiter, validateRegister, register);
router.post('/login', authLimiter, validateLogin, login);
router.post('/verify-otp', verifyOtp);
router.post('/resend-otp', resendOtp);
router.post('/forgot-password', authLimiter, forgotPassword);
router.put('/reset-password/:token', resetPassword);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/refresh', refreshToken);
router.post('/google', googleAuth);
router.post('/logout', protect, logout);

export default router;
