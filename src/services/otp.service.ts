import crypto from 'node:crypto';
import { prisma } from '../prisma';
import { env } from '../config';

const OTP_LENGTH = 6;
const PURPOSE_RESET_PASSWORD = 'RESET_PASSWORD';

function generateOtp(): string {
  const digits = '0123456789';
  let otp = '';
  const bytes = crypto.randomBytes(OTP_LENGTH);
  for (let i = 0; i < OTP_LENGTH; i++) otp += digits[bytes[i]! % 10];
  return otp;
}

function hashOtp(otp: string): string {
  return crypto.createHash('sha256').update(otp + env.SESSION_SECRET).digest('hex');
}

export const otpService = {
  async createResetPasswordOtp(phone: string): Promise<string> {
    const otp = generateOtp();
    const otpHash = hashOtp(otp);
    const expiresAt = new Date(Date.now() + env.OTP_EXPIRY_MINUTES * 60 * 1000);
    await prisma.otp.deleteMany({ where: { phone, purpose: PURPOSE_RESET_PASSWORD } });
    await prisma.otp.create({
      data: { phone, otpHash, purpose: PURPOSE_RESET_PASSWORD, expiresAt },
    });
    return otp;
  },

  async verifyResetPasswordOtp(phone: string, otp: string): Promise<boolean> {
    const row = await prisma.otp.findFirst({
      where: { phone, purpose: PURPOSE_RESET_PASSWORD },
      orderBy: { createdAt: 'desc' },
    });
    if (!row || row.expiresAt < new Date()) return false;
    const hash = hashOtp(otp);
    if (hash !== row.otpHash) return false;
    await prisma.otp.deleteMany({ where: { id: row.id } });
    return true;
  },
};
