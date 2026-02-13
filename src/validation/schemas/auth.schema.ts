import { z } from 'zod';
import { UserRole } from '../../interfaces/auth.types';

const phoneSchema = z.string().min(10, 'Invalid phone').max(15);
const passwordSchema = z.string().min(8, 'Password must be at least 8 characters');

export const signupArtiSchema = z.object({
  name: z.string().min(1).max(100),
  phone: phoneSchema,
  password: passwordSchema,
  nic: z.string().min(1).max(20),
  licenseNumber: z.string().max(50).optional(),
  businessType: z.enum(['ALU', 'PIYAZ', 'FRUIT', 'MIXED']).or(z.string().max(20)),
  shopName: z.string().max(100).optional(),
  shopAddress: z.string().max(200).optional(),
  profileImage: z.string().url().optional().or(z.literal('')),
});

export const signupUserSchema = z.object({
  name: z.string().min(1).max(100),
  phone: phoneSchema,
  password: passwordSchema,
  nic: z.string().max(20).optional(),
  dob: z.string().datetime().optional().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  profileImage: z.string().url().optional().or(z.literal('')),
});

export const loginSchema = z.object({
  phone: phoneSchema,
  password: passwordSchema,
  role: z.nativeEnum(UserRole),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: passwordSchema,
});

export const resetPasswordRequestSchema = z.object({
  phone: phoneSchema,
  role: z.nativeEnum(UserRole),
});

export const verifyOtpResetSchema = z.object({
  phone: phoneSchema,
  otp: z.string().length(6),
  newPassword: passwordSchema,
});

export const editProfileArtiSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  licenseNumber: z.string().max(50).optional(),
  businessType: z.enum(['ALU', 'PIYAZ', 'FRUIT', 'MIXED']).or(z.string().max(20)).optional(),
  shopName: z.string().max(100).optional(),
  shopAddress: z.string().max(200).optional(),
  profileImage: z.string().url().optional().or(z.literal('')),
});

export const editProfileUserSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  nic: z.string().max(20).optional(),
  dob: z.string().datetime().optional().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
  profileImage: z.string().url().optional().or(z.literal('')),
});

export const editProfileSchema = editProfileArtiSchema.merge(editProfileUserSchema).partial();

export type SignupArtiInput = z.infer<typeof signupArtiSchema>;
export type SignupUserInput = z.infer<typeof signupUserSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshInput = z.infer<typeof refreshSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type ResetPasswordRequestInput = z.infer<typeof resetPasswordRequestSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpResetSchema>;
export type EditProfileArtiInput = z.infer<typeof editProfileArtiSchema>;
export type EditProfileUserInput = z.infer<typeof editProfileUserSchema>;
