import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import {
  validate,
  signupArtiSchema,
  signupUserSchema,
  loginSchema,
  refreshSchema,
  changePasswordSchema,
  resetPasswordRequestSchema,
  verifyOtpResetSchema,
  editProfileSchema,
} from '../validation';
import { authRateLimiter } from '../middlewares/security/rateLimit.middleware';
import { requireAuth } from '../middlewares/auth.middleware';

const router: Router = Router();

router.post('/signup/arti', authRateLimiter, validate(signupArtiSchema), authController.signupArti);
router.post('/signup/user', authRateLimiter, validate(signupUserSchema), authController.signupUser);
router.post('/login', authRateLimiter, validate(loginSchema), authController.login);
router.post('/refresh', authRateLimiter, validate(refreshSchema), authController.refresh);
router.post('/logout', requireAuth, authController.logout);
router.post('/reset-password', authRateLimiter, validate(resetPasswordRequestSchema), authController.resetPassword);
router.post('/verify-otp', authRateLimiter, validate(verifyOtpResetSchema), authController.verifyOtp);
router.patch('/change-password', requireAuth, validate(changePasswordSchema), authController.changePassword);
router.get('/me', requireAuth, authController.me);
router.patch('/profile', requireAuth, validate(editProfileSchema), authController.editProfile);

export const authRoutes = router;
