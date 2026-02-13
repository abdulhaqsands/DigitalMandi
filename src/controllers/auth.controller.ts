import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import type { UserRole } from '../interfaces/auth.types';
import type {
  SignupArtiInput,
  SignupUserInput,
  LoginInput,
  RefreshInput,
  ChangePasswordInput,
  ResetPasswordRequestInput,
  VerifyOtpInput,
  EditProfileArtiInput,
  EditProfileUserInput,
} from '../validation';

function getValidatedBody<T>(req: Request): T {
  return (req as any)._validated_body as T;
}

export const authController = {
  async signupArti(req: Request, res: Response) {
    const input = getValidatedBody<SignupArtiInput>(req);
    const result = await authService.signupArti(input);
    res.status(201).json({ success: true, data: result });
  },

  async signupUser(req: Request, res: Response) {
    const input = getValidatedBody<SignupUserInput>(req);
    const result = await authService.signupUser(input);
    res.status(201).json({ success: true, data: result });
  },

  async login(req: Request, res: Response) {
    const input = getValidatedBody<LoginInput>(req);
    const result = await authService.login(input.role as UserRole, input);
    res.json({ success: true, data: result });
  },

  async refresh(req: Request, res: Response) {
    const input = getValidatedBody<RefreshInput>(req);
    const result = await authService.refresh(input.refreshToken);
    res.json({ success: true, data: result });
  },

  async logout(req: Request, res: Response) {
    if (!req.user) {
      res.json({ success: true, message: 'Logged out' });
      return;
    }
    await authService.logout(req.user.role as UserRole, req.user.id);
    res.json({ success: true, message: 'Logged out' });
  },

  async changePassword(req: Request, res: Response) {
    const input = getValidatedBody<ChangePasswordInput>(req);
    await authService.changePassword(req.user!.role as UserRole, req.user!.id, input);
    res.json({ success: true, message: 'Password changed' });
  },

  async resetPassword(req: Request, res: Response) {
    const input = getValidatedBody<ResetPasswordRequestInput>(req);
    const result = await authService.requestResetPassword(input.phone, input.role as UserRole);
    res.json({ success: true, data: result });
  },

  async verifyOtp(req: Request, res: Response) {
    const input = getValidatedBody<VerifyOtpInput>(req);
    const result = await authService.verifyOtpAndResetPassword(input);
    res.json({ success: true, data: result });
  },

  async me(req: Request, res: Response) {
    const profile = await authService.getProfile(req.user!.role as UserRole, req.user!.id);
    res.json({ success: true, data: profile });
  },

  async editProfile(req: Request, res: Response) {
    const role = req.user!.role as UserRole;
    const input = getValidatedBody<EditProfileArtiInput & EditProfileUserInput>(req);
    if (role === 'ARTI') {
      const data = await authService.editProfileArti(req.user!.id, input);
      res.json({ success: true, data });
    } else {
      const data = await authService.editProfileUser(req.user!.id, input);
      res.json({ success: true, data });
    }
  },
};
