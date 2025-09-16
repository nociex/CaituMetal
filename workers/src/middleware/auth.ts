/**
 * 认证中间件
 * 老梁出品，安全认证拦截！
 */

import { verifyToken, extractTokenFromRequest, hasPermission } from '@/utils/auth';
import { errorResponse } from '@/utils/cors';
import { DatabaseManager } from '@/utils/database';
import type { Env, RequestWithUser, Middleware, Admin } from '@/types';

/**
 * JWT认证中间件
 */
export const authenticate: Middleware = async (request, env, ctx) => {
  const token = extractTokenFromRequest(request);
  
  if (!token) {
    return errorResponse('缺少认证令牌', 401, 'MISSING_TOKEN');
  }

  const payload = await verifyToken(token, env);
  
  if (!payload) {
    return errorResponse('无效或过期的令牌', 401, 'INVALID_TOKEN');
  }

  // 检查用户是否仍然存在且活跃
  const db = new DatabaseManager(env.DB);
  const admin = await db.queryFirst<Admin>(
    'SELECT * FROM admins WHERE id = ? AND is_active = TRUE',
    [payload.sub]
  );

  if (!admin) {
    return errorResponse('用户不存在或已被停用', 401, 'USER_NOT_FOUND');
  }

  // 检查账户是否被锁定
  if (admin.locked_until && new Date(admin.locked_until) > new Date()) {
    return errorResponse('账户已被锁定', 423, 'ACCOUNT_LOCKED');
  }

  // 将用户信息附加到请求对象
  request.user = payload;
  request.admin = admin;

  return null; // 继续处理请求
};

/**
 * 角色权限检查中间件
 */
export const requireRole = (requiredRole: string): Middleware => {
  return async (request, env, ctx) => {
    if (!request.user) {
      return errorResponse('未认证的请求', 401, 'UNAUTHENTICATED');
    }

    if (!hasPermission(request.user.role, requiredRole)) {
      return errorResponse('权限不足', 403, 'INSUFFICIENT_PERMISSIONS', {
        required: requiredRole,
        current: request.user.role
      });
    }

    return null;
  };
};

/**
 * 超级管理员权限检查
 */
export const requireSuperAdmin: Middleware = requireRole('super_admin');

/**
 * 管理员权限检查
 */
export const requireAdmin: Middleware = requireRole('admin');

/**
 * 编辑权限检查
 */
export const requireEditor: Middleware = requireRole('editor');

/**
 * 特定权限检查中间件
 */
export const requirePermission = (permission: string): Middleware => {
  return async (request, env, ctx) => {
    if (!request.user || !request.admin) {
      return errorResponse('未认证的请求', 401, 'UNAUTHENTICATED');
    }

    // 超级管理员拥有所有权限
    if (request.user.role === 'super_admin') {
      return null;
    }

    // 检查特定权限
    try {
      const permissions = request.admin.permissions ? JSON.parse(request.admin.permissions) : [];
      
      if (!permissions.includes(permission)) {
        return errorResponse('权限不足', 403, 'INSUFFICIENT_PERMISSIONS', {
          required: permission
        });
      }
    } catch (error) {
      console.error('Permission parsing error:', error);
      return errorResponse('权限验证失败', 500, 'PERMISSION_VALIDATION_ERROR');
    }

    return null;
  };
};

/**
 * 资源所有者检查中间件
 * 检查用户是否为资源的所有者或有权限操作
 */
export const requireOwnership = (resourceIdParam: string = 'id', resourceType: string = 'article'): Middleware => {
  return async (request, env, ctx) => {
    if (!request.user) {
      return errorResponse('未认证的请求', 401, 'UNAUTHENTICATED');
    }

    // 超级管理员和管理员可以操作所有资源
    if (hasPermission(request.user.role, 'admin')) {
      return null;
    }

    // 这里可以根据资源类型实现具体的所有权检查逻辑
    // 例如检查文章的创建者是否为当前用户
    
    return null; // 暂时允许，具体实现根据业务需求
  };
};

/**
 * API密钥认证中间件 (可选)
 */
export const authenticateAPIKey: Middleware = async (request, env, ctx) => {
  const apiKey = request.headers.get('X-API-Key');
  
  if (!apiKey) {
    return errorResponse('缺少API密钥', 401, 'MISSING_API_KEY');
  }

  // 验证API密钥格式
  if (!apiKey.startsWith('caitu_')) {
    return errorResponse('无效的API密钥格式', 401, 'INVALID_API_KEY_FORMAT');
  }

  // 这里可以实现API密钥的数据库验证
  // 暂时使用环境变量中的密钥
  if (apiKey !== env.ADMIN_TOKEN) {
    return errorResponse('无效的API密钥', 401, 'INVALID_API_KEY');
  }

  return null;
};

/**
 * 记录管理员操作日志
 */
export const logAdminAction = (action: string, targetType: string) => {
  return async (request: RequestWithUser, env: Env, targetId?: string, oldValues?: any, newValues?: any) => {
    if (!request.user) return;

    const db = new DatabaseManager(env.DB);
    
    try {
      await db.insert(
        `INSERT INTO audit_logs (
          admin_id, action, target_type, target_id, 
          old_values, new_values, ip_address, user_agent, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          request.user.sub,
          action,
          targetType,
          targetId || null,
          oldValues ? JSON.stringify(oldValues) : null,
          newValues ? JSON.stringify(newValues) : null,
          request.headers.get('CF-Connecting-IP'),
          request.headers.get('User-Agent'),
          new Date().toISOString()
        ]
      );
    } catch (error) {
      console.error('Failed to log admin action:', error);
      // 日志记录失败不应该影响主要操作
    }
  };
};

/**
 * 会话刷新中间件
 * 在令牌即将过期时自动刷新
 */
export const refreshSession: Middleware = async (request, env, ctx) => {
  if (!request.user) return null;

  const now = Math.floor(Date.now() / 1000);
  const timeUntilExpiry = request.user.exp - now;
  
  // 如果令牌在10分钟内过期，添加刷新提示头
  if (timeUntilExpiry < 600) {
    request.shouldRefreshToken = true;
  }

  return null;
};

/**
 * 多重认证检查 (可选功能)
 */
export const requireMFA: Middleware = async (request, env, ctx) => {
  if (!request.user || !request.admin) {
    return errorResponse('未认证的请求', 401, 'UNAUTHENTICATED');
  }

  // 检查是否需要多重认证
  const requiresMFA = request.admin.role === 'super_admin' || 
                     JSON.parse(request.admin.permissions || '[]').includes('require_mfa');

  if (requiresMFA) {
    const mfaToken = request.headers.get('X-MFA-Token');
    
    if (!mfaToken) {
      return errorResponse('需要多重认证', 428, 'MFA_REQUIRED');
    }

    // 这里实现MFA验证逻辑
    // 可以是TOTP、SMS或邮箱验证码
  }

  return null;
};

/**
 * 组合中间件执行器
 */
export async function runMiddleware(
  middlewares: Middleware[],
  request: RequestWithUser,
  env: Env,
  ctx: ExecutionContext
): Promise<Response | null> {
  for (const middleware of middlewares) {
    const result = await middleware(request, env, ctx);
    if (result) {
      return result; // 中间件返回了响应，停止执行
    }
  }
  return null; // 所有中间件都通过
}