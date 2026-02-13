export enum UserRole {
  ARTI = 'ARTI',
  USER = 'USER',
}

export interface JwtPayload {
  sub: string;
  phone: string;
  role: UserRole;
  type: 'access' | 'refresh';
  iat?: number;
  exp?: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number; // seconds
}

export interface ArtiSafe {
  id: string;
  name: string;
  phone: string;
  nic: string;
  licenseNumber: string | null;
  businessType: string;
  shopName: string | null;
  shopAddress: string | null;
  profileImage: string | null;
  isVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserSafe {
  id: string;
  name: string;
  phone: string;
  nic: string | null;
  dob: Date | null;
  profileImage: string | null;
  isActive: boolean;
  createdAt: Date;
}
