import bcrypt from 'bcryptjs';
import { prisma } from '../prisma';
import { signAccessToken, signRefreshToken, verifyToken, getAccessExpirySeconds } from '../config';
import { otpService } from './otp.service';
import { UserRole } from '../interfaces/auth.types';
import { env } from '../config';
import type {
  SignupArtiInput,
  SignupUserInput,
  LoginInput,
  ChangePasswordInput,
  VerifyOtpInput,
  EditProfileArtiInput,
  EditProfileUserInput,
} from '../validation';

const SALT_ROUNDS = 12;

function hashRefreshToken(token: string): string {
  const crypto = require('node:crypto');
  return crypto.createHash('sha256').update(token).digest('hex');
}

export const authService = {
  async signupArti(input: SignupArtiInput) {
    const [existingPhone, existingNic] = await Promise.all([
      prisma.arti.findUnique({ where: { phone: input.phone } }),
      prisma.arti.findUnique({ where: { nic: input.nic } }),
    ]);
    if (existingPhone) throw new Error('Phone already registered');
    if (existingNic) throw new Error('NIC already registered');
    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const arti = await prisma.$transaction(async (tx) => {
      const shop = await tx.party.create({
        data: {
          name: input.shopName || input.name,
          phone: input.phone,
          type: 'SHOP',
          shopName: input.shopName ?? null,
          address: input.shopAddress ?? null,
        },
      });
      return tx.arti.create({
        data: {
          name: input.name,
          phone: input.phone,
          password: passwordHash,
          nic: input.nic,
          licenseNumber: input.licenseNumber ?? null,
          businessType: input.businessType,
          shopName: input.shopName ?? null,
          shopAddress: input.shopAddress ?? null,
          profileImage: input.profileImage ?? null,
          partyId: shop.id,
        },
      });
    });
    return authService.issueTokens(arti.id, arti.phone, UserRole.ARTI, arti.refreshTokenHash);
  },

  async signupUser(input: SignupUserInput) {
    const existing = await prisma.user.findUnique({ where: { phone: input.phone } });
    if (existing) throw new Error('Phone already registered');
    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const user = await prisma.user.create({
      data: {
        name: input.name,
        phone: input.phone,
        password: passwordHash,
        nic: input.nic ?? null,
        dob: input.dob ? new Date(input.dob) : null,
        profileImage: input.profileImage ?? null,
      },
    });
    return authService.issueTokens(user.id, user.phone, UserRole.USER, user.refreshTokenHash);
  },

  async login(role: UserRole, input: LoginInput) {
    if (role === 'ARTI') {
      const arti = await prisma.arti.findUnique({ where: { phone: input.phone } });
      if (!arti || !arti.isActive) throw new Error('Invalid credentials');
      const ok = await bcrypt.compare(input.password, arti.password);
      if (!ok) throw new Error('Invalid credentials');
      return authService.issueTokens(arti.id, arti.phone, UserRole.ARTI, arti.refreshTokenHash);
    } else {
      const user = await prisma.user.findUnique({ where: { phone: input.phone } });
      if (!user || !user.isActive) throw new Error('Invalid credentials');
      const ok = await bcrypt.compare(input.password, user.password);
      if (!ok) throw new Error('Invalid credentials');
      return authService.issueTokens(user.id, user.phone, UserRole.USER, user.refreshTokenHash);
    }
  },

  async issueTokens(
    sub: string,
    phone: string,
    role: UserRole,
    existingRefreshHash: string | null
  ) {
    const payload = { sub, phone, role };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);
    const refreshHash = hashRefreshToken(refreshToken);
    if (role === 'ARTI') {
      await prisma.arti.update({ where: { id: sub }, data: { refreshTokenHash: refreshHash } });
    } else {
      await prisma.user.update({ where: { id: sub }, data: { refreshTokenHash: refreshHash } });
    }
    return {
      accessToken,
      refreshToken,
      expiresIn: getAccessExpirySeconds(),
      user: await authService.getProfile(role, sub),
    };
  },

  async refresh(refreshToken: string) {
    const payload = verifyToken(refreshToken);
    if (payload.type !== 'refresh') throw new Error('Invalid token');
    const hash = hashRefreshToken(refreshToken);
    if (payload.role === 'ARTI') {
      const arti = await prisma.arti.findUnique({ where: { id: payload.sub } });
      if (!arti || arti.refreshTokenHash !== hash || !arti.isActive) throw new Error('Invalid token');
      return authService.issueTokens(arti.id, arti.phone, UserRole.ARTI, arti.refreshTokenHash);
    } else {
      const user = await prisma.user.findUnique({ where: { id: payload.sub } });
      if (!user || user.refreshTokenHash !== hash || !user.isActive) throw new Error('Invalid token');
      return authService.issueTokens(user.id, user.phone, UserRole.USER, user.refreshTokenHash);
    }
  },

  async logout(role: UserRole, id: string) {
    if (role === 'ARTI') {
      await prisma.arti.update({ where: { id }, data: { refreshTokenHash: null } });
    } else {
      await prisma.user.update({ where: { id }, data: { refreshTokenHash: null } });
    }
  },

  async changePassword(role: UserRole, id: string, input: ChangePasswordInput) {
    if (role === 'ARTI') {
      const arti = await prisma.arti.findUnique({ where: { id } });
      if (!arti) throw new Error('Not found');
      const ok = await bcrypt.compare(input.currentPassword, arti.password);
      if (!ok) throw new Error('Current password is wrong');
      const hash = await bcrypt.hash(input.newPassword, SALT_ROUNDS);
      await prisma.arti.update({ where: { id }, data: { password: hash, refreshTokenHash: null } });
    } else {
      const user = await prisma.user.findUnique({ where: { id } });
      if (!user) throw new Error('Not found');
      const ok = await bcrypt.compare(input.currentPassword, user.password);
      if (!ok) throw new Error('Current password is wrong');
      const hash = await bcrypt.hash(input.newPassword, SALT_ROUNDS);
      await prisma.user.update({ where: { id }, data: { password: hash, refreshTokenHash: null } });
    }
  },

  async requestResetPassword(phone: string, role: UserRole) {
    if (role === 'ARTI') {
      const arti = await prisma.arti.findUnique({ where: { phone } });
      if (!arti) throw new Error('Phone not found');
    } else {
      const user = await prisma.user.findUnique({ where: { phone } });
      if (!user) throw new Error('Phone not found');
    }
    const otp = await otpService.createResetPasswordOtp(phone);
    return { otpSent: true, expiresInMinutes: env.OTP_EXPIRY_MINUTES };
  },

  async verifyOtpAndResetPassword(input: VerifyOtpInput & { newPassword: string }) {
    const ok = await otpService.verifyResetPasswordOtp(input.phone, input.otp);
    if (!ok) throw new Error('Invalid or expired OTP');
    const passwordHash = await bcrypt.hash(input.newPassword, SALT_ROUNDS);
    const arti = await prisma.arti.findUnique({ where: { phone: input.phone } });
    if (arti) {
      await prisma.arti.update({
        where: { id: arti.id },
        data: { password: passwordHash, refreshTokenHash: null },
      });
      return { role: 'ARTI' as const };
    }
    const user = await prisma.user.findUnique({ where: { phone: input.phone } });
    if (user) {
      await prisma.user.update({
        where: { id: user.id },
        data: { password: passwordHash, refreshTokenHash: null },
      });
      return { role: 'USER' as const };
    }
    throw new Error('User not found');
  },

  async getProfile(role: UserRole, id: string) {
    if (role === 'ARTI') {
      const arti = await prisma.arti.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          phone: true,
          nic: true,
          licenseNumber: true,
          businessType: true,
          shopName: true,
          shopAddress: true,
          profileImage: true,
          isVerified: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      if (!arti) throw new Error('Not found');
      return { role: 'ARTI' as const, ...arti };
    } else {
      const user = await prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          phone: true,
          nic: true,
          dob: true,
          profileImage: true,
          isActive: true,
          createdAt: true,
        },
      });
      if (!user) throw new Error('Not found');
      return { role: 'USER' as const, ...user };
    }
  },

  async editProfileArti(id: string, input: EditProfileArtiInput) {
    const arti = await prisma.arti.update({
      where: { id },
      data: {
        ...(input.name != null && { name: input.name }),
        ...(input.licenseNumber != null && { licenseNumber: input.licenseNumber }),
        ...(input.businessType != null && { businessType: input.businessType }),
        ...(input.shopName != null && { shopName: input.shopName }),
        ...(input.shopAddress != null && { shopAddress: input.shopAddress }),
        ...(input.profileImage != null && { profileImage: input.profileImage }),
      },
      select: {
        id: true,
        name: true,
        phone: true,
        nic: true,
        licenseNumber: true,
        businessType: true,
        shopName: true,
        shopAddress: true,
        profileImage: true,
        isVerified: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return { role: 'ARTI' as const, ...arti };
  },

  async editProfileUser(id: string, input: EditProfileUserInput) {
    const user = await prisma.user.update({
      where: { id },
      data: {
        ...(input.name != null && { name: input.name }),
        ...(input.nic != null && { nic: input.nic }),
        ...(input.dob != null && { dob: new Date(input.dob) }),
        ...(input.profileImage != null && { profileImage: input.profileImage }),
      },
      select: {
        id: true,
        name: true,
        phone: true,
        nic: true,
        dob: true,
        profileImage: true,
        isActive: true,
        createdAt: true,
      },
    });
    return { role: 'USER' as const, ...user };
  },
};
