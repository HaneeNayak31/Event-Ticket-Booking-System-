import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { NextFunction, Response } from 'express';
import { config } from './config.js';
import type { AuthenticatedRequest, AuthUser } from './types.js';
import { Role } from '@prisma/client';
import { jwtUserSchema } from './validation.js';

export function hashPassword(password: string) { return bcrypt.hash(password, 12); }
export function verifyPassword(password: string, hash: string) { return bcrypt.compare(password, hash); }
export function createToken(user: AuthUser) { return jwt.sign(user, config.JWT_SECRET, { expiresIn: config.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] }); }

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const header = req.header('authorization');
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ error: 'Authentication required' });
  try {
    req.user = jwtUserSchema.parse(jwt.verify(header.slice(7), config.JWT_SECRET)) as AuthUser;
    next();
  } catch { return res.status(401).json({ error: 'Invalid or expired token' }); }
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (req.user?.role !== Role.ADMIN) return res.status(403).json({ error: 'Admin access required' });
  next();
}
