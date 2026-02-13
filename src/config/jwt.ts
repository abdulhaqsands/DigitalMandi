import jwt from 'jsonwebtoken';
import { env } from './env';
import type { JwtPayload } from '../interfaces/auth.types';

const secret = env.JWT_SECRET;
const accessExpiry = env.JWT_ACCESS_EXPIRY;
const refreshExpiry = env.JWT_REFRESH_EXPIRY;

export function signAccessToken(payload: Omit<JwtPayload, 'type' | 'iat' | 'exp'>): string {
  return jwt.sign(
    { ...payload, type: 'access' },
    secret as jwt.Secret,
    { expiresIn: accessExpiry } as jwt.SignOptions
  );
}

export function signRefreshToken(payload: Omit<JwtPayload, 'type' | 'iat' | 'exp'>): string {
  return jwt.sign(
    { ...payload, type: 'refresh' },
    secret as jwt.Secret,
    { expiresIn: refreshExpiry } as jwt.SignOptions
  );
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, secret as jwt.Secret) as JwtPayload;
}

export function getAccessExpirySeconds(): number {
  const m = accessExpiry.match(/^(\d+)([smhd])$/);
  if (!m) return 900; // default 15 min
  const n = parseInt(m[1], 10);
  const unit = m[2];
  if (unit === 's') return n;
  if (unit === 'm') return n * 60;
  if (unit === 'h') return n * 3600;
  if (unit === 'd') return n * 86400;
  return 900;
}
