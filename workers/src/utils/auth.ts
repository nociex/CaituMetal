/**
 * 认证工具函数
 * 老梁出品，安全认证系统！
 */

import jwt from '@tsndr/cloudflare-worker-jwt';
import bcrypt from 'bcryptjs';
import type { Env, JWTPayload, Admin } from '@/types';

/**
 * 密码哈希
 */
export async function hashPassword(password: string): Promise<{ hash: string; salt: string }> {
  const salt = await bcrypt.genSalt(12);
  const hash = await bcrypt.hash(password, salt);
  
  return { hash, salt };
}

/**
 * 验证密码
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  try {
    return await bcrypt.compare(password, hash);
  } catch (error) {
    console.error('Password verification error:', error);
    return false;
  }
}

/**
 * 生成JWT令牌
 */
export async function generateToken(admin: Admin, env: Env, expiresIn: number = 3600): Promise<string> {
  const payload: JWTPayload = {
    sub: admin.id.toString(),
    username: admin.username,
    email: admin.email,
    role: admin.role,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + expiresIn
  };

  return await jwt.sign(payload, env.JWT_SECRET);
}

/**
 * 生成刷新令牌 (长期有效)
 */
export async function generateRefreshToken(admin: Admin, env: Env): Promise<string> {
  const payload = {
    sub: admin.id.toString(),
    type: 'refresh',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (7 * 24 * 3600) // 7天
  };

  return await jwt.sign(payload, env.JWT_SECRET);
}

/**
 * 验证JWT令牌
 */
export async function verifyToken(token: string, env: Env): Promise<JWTPayload | null> {
  try {
    const isValid = await jwt.verify(token, env.JWT_SECRET);
    
    if (!isValid) {
      return null;
    }

    const decoded = jwt.decode(token);
    const payload = decoded.payload as JWTPayload;
    
    // 检查令牌是否过期
    if (payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  } catch (error) {
    console.error('Token verification error:', error);
    return null;
  }
}

/**
 * 从请求中提取令牌
 */
export function extractTokenFromRequest(request: Request): string | null {
  const authorization = request.headers.get('Authorization');
  
  if (!authorization) {
    return null;
  }

  if (!authorization.startsWith('Bearer ')) {
    return null;
  }

  return authorization.substring(7);
}

/**
 * 权限检查
 */
export function hasPermission(userRole: string, requiredRole: string): boolean {
  const roleHierarchy = {
    'viewer': 0,
    'editor': 1,
    'admin': 2,
    'super_admin': 3
  };

  const userLevel = roleHierarchy[userRole] || 0;
  const requiredLevel = roleHierarchy[requiredRole] || 0;

  return userLevel >= requiredLevel;
}

/**
 * 检查特定权限
 */
export function checkSpecificPermission(admin: Admin, permission: string): boolean {
  if (admin.role === 'super_admin') {
    return true; // 超级管理员拥有所有权限
  }

  if (!admin.permissions) {
    return false;
  }

  try {
    const permissions = JSON.parse(admin.permissions);
    return permissions.includes(permission);
  } catch (error) {
    console.error('Permission parsing error:', error);
    return false;
  }
}

/**
 * 生成安全的随机字符串
 */
export function generateSecureRandom(length: number = 32): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return result;
}

/**
 * 检查账户锁定状态
 */
export function isAccountLocked(admin: Admin): boolean {
  if (!admin.locked_until) {
    return false;
  }

  const lockUntil = new Date(admin.locked_until);
  return lockUntil > new Date();
}

/**
 * 计算账户锁定时间
 */
export function calculateLockTime(loginAttempts: number): Date | null {
  if (loginAttempts < 5) {
    return null; // 不锁定
  }

  // 锁定时间递增: 5次=15分钟, 10次=1小时, 15次=24小时
  let lockMinutes = 15;
  if (loginAttempts >= 15) {
    lockMinutes = 24 * 60; // 24小时
  } else if (loginAttempts >= 10) {
    lockMinutes = 60; // 1小时
  }

  return new Date(Date.now() + lockMinutes * 60 * 1000);
}

/**
 * IP地址验证
 */
export function validateIPAddress(ip: string): boolean {
  const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
  const ipv6Regex = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;
  
  return ipv4Regex.test(ip) || ipv6Regex.test(ip);
}

/**
 * 生成API密钥
 */
export function generateAPIKey(): string {
  const timestamp = Date.now().toString(36);
  const random = generateSecureRandom(16);
  return `caitu_${timestamp}_${random}`;
}

/**
 * 创建密码重置令牌
 */
export async function createPasswordResetToken(admin: Admin, env: Env): Promise<string> {
  const payload = {
    sub: admin.id.toString(),
    type: 'password_reset',
    email: admin.email,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 1800 // 30分钟有效
  };

  return await jwt.sign(payload, env.JWT_SECRET);
}

/**
 * 验证密码重置令牌
 */
export async function verifyPasswordResetToken(token: string, env: Env): Promise<{ userId: string; email: string } | null> {
  try {
    const isValid = await jwt.verify(token, env.JWT_SECRET);
    
    if (!isValid) {
      return null;
    }

    const decoded = jwt.decode(token);
    const payload = decoded.payload as any;
    
    if (payload.type !== 'password_reset') {
      return null;
    }

    if (payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return {
      userId: payload.sub,
      email: payload.email
    };
  } catch (error) {
    console.error('Password reset token verification error:', error);
    return null;
  }
}

/**
 * 密码强度验证
 */
export function validatePasswordStrength(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('密码长度至少8个字符');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('密码必须包含至少一个大写字母');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('密码必须包含至少一个小写字母');
  }

  if (!/\d/.test(password)) {
    errors.push('密码必须包含至少一个数字');
  }

  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('密码必须包含至少一个特殊字符');
  }

  // 检查常用弱密码
  const commonPasswords = [
    'password', '123456', 'admin', 'qwerty', 'password123',
    'admin123', '12345678', 'caitu123', 'metal123'
  ];
  
  if (commonPasswords.includes(password.toLowerCase())) {
    errors.push('不能使用常用密码');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}