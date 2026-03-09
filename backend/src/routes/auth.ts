import { Router } from 'express';
import { register, login, refreshTokens, logout, googleCallback } from '../controllers/authController';
import { sendPhoneOTP, verifyPhoneOTP } from '../controllers/otpController';
import { authRateLimiter } from '../middleware/rateLimiter';
import passport from 'passport';

const router = Router();

router.post('/register', authRateLimiter, register);
router.post('/login', authRateLimiter, login);
router.post('/refresh', refreshTokens);
router.post('/logout', logout);

// Phone OTP
router.post('/send-otp', authRateLimiter, sendPhoneOTP);
router.post('/verify-otp', authRateLimiter, verifyPhoneOTP);

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/google/callback', passport.authenticate('google', { session: false, failureRedirect: '/login' }), googleCallback);

export default router;
