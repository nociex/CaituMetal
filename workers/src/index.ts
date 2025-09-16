/**
 * Cloudflare Workers 主入口
 * 老梁出品，路由分发精准到位！
 */

import { Router } from 'itty-router';
import { withCors } from '@/utils/cors';
import { addRateLimitHeaders } from '@/middleware/rateLimit';
import { runMiddleware } from '@/middleware/auth';
import type { Env, RequestWithUser, RouteHandler } from '@/types';

// 导入路由处理器
import {
  submitArticle,
  getArticles,
  getArticleBySlug,
  getFeaturedArticles,
  getRelatedArticles,
  likeArticle
} from '@/routes/articles';

import {
  adminLogin,
  getAdminArticles,
  approveArticle,
  rejectArticle,
  publishArticle,
  getDashboardStats,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getAdmins,
  createAdmin,
  updateAdmin,
  deleteAdmin,
  getAuditLogs,
  getSettings,
  updateSettings,
  generateReport
} from '@/routes/admin';

// 导入中间件
import {
  authenticate,
  requireAdmin,
  requireSuperAdmin,
  refreshSession
} from '@/middleware/auth';

import {
  normalRateLimit,
  strictRateLimit,
  lenientRateLimit,
  loginRateLimit,
  articleSubmissionRateLimit
} from '@/middleware/rateLimit';

// 创建路由器
const router = Router();

/**
 * 健康检查端点
 */
router.get('/health', (request: Request, env: Env) => {
  return new Response(JSON.stringify({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
});

/**
 * API信息端点
 */
router.get('/api', (request: Request, env: Env) => {
  return new Response(JSON.stringify({
    name: '佛山彩途金属API',
    version: '1.0.0',
    description: '文章投稿和管理系统API',
    endpoints: {
      articles: '/api/articles',
      admin: '/api/admin',
      auth: '/api/admin/login'
    },
    documentation: `${env.FRONTEND_URL}/api-docs`
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
});

// ==================== 公开API路由 ====================

/**
 * 文章相关的公开API
 */
// 投稿文章 - 严格限制
router.post('/api/articles', withMiddleware([articleSubmissionRateLimit]), submitArticle);

// 获取文章列表 - 宽松限制
router.get('/api/articles', withMiddleware([lenientRateLimit]), getArticles);

// 获取单篇文章 - 宽松限制
router.get('/api/articles/:slug', withMiddleware([lenientRateLimit]), getArticleBySlug);

// 获取推荐文章 - 宽松限制
router.get('/api/articles/featured', withMiddleware([lenientRateLimit]), getFeaturedArticles);

// 获取相关文章 - 宽松限制
router.get('/api/articles/:slug/related', withMiddleware([lenientRateLimit]), getRelatedArticles);

// 文章点赞 - 普通限制
router.post('/api/articles/:slug/like', withMiddleware([normalRateLimit]), likeArticle);

// ==================== 管理员API路由 ====================

/**
 * 管理员认证
 */
// 管理员登录 - 登录专用限制
router.post('/api/admin/login', withMiddleware([loginRateLimit]), adminLogin);

/**
 * 需要管理员权限的路由
 */
// 仪表盘数据 - 需要认证和会话刷新
router.get('/api/admin/dashboard/stats', 
  withMiddleware([normalRateLimit, authenticate, refreshSession]),
  getDashboardStats
);

// 获取待审核文章 - 需要编辑权限
router.get('/api/admin/articles',
  withMiddleware([normalRateLimit, authenticate, refreshSession]),
  getAdminArticles
);

// 审核操作 - 需要编辑权限，严格限制
router.put('/api/admin/articles/:id/approve',
  withMiddleware([strictRateLimit, authenticate, requireAdmin]),
  approveArticle
);

router.put('/api/admin/articles/:id/reject',
  withMiddleware([strictRateLimit, authenticate, requireAdmin]),
  rejectArticle
);

router.put('/api/admin/articles/:id/publish',
  withMiddleware([strictRateLimit, authenticate, requireAdmin]),
  publishArticle
);

// 分类管理 - 需要管理员权限
router.get('/api/admin/categories',
  withMiddleware([normalRateLimit, authenticate]),
  getCategories
);

router.post('/api/admin/categories',
  withMiddleware([strictRateLimit, authenticate, requireAdmin]),
  createCategory
);

router.put('/api/admin/categories/:id',
  withMiddleware([strictRateLimit, authenticate, requireAdmin]),
  updateCategory
);

router.delete('/api/admin/categories/:id',
  withMiddleware([strictRateLimit, authenticate, requireAdmin]),
  deleteCategory
);

// 管理员管理 - 需要超级管理员权限
router.get('/api/admin/admins',
  withMiddleware([normalRateLimit, authenticate, requireSuperAdmin]),
  getAdmins
);

router.post('/api/admin/admins',
  withMiddleware([strictRateLimit, authenticate, requireSuperAdmin]),
  createAdmin
);

router.put('/api/admin/admins/:id',
  withMiddleware([strictRateLimit, authenticate, requireSuperAdmin]),
  updateAdmin
);

router.delete('/api/admin/admins/:id',
  withMiddleware([strictRateLimit, authenticate, requireSuperAdmin]),
  deleteAdmin
);

// 审计日志 - 需要管理员权限
router.get('/api/admin/audit-logs',
  withMiddleware([normalRateLimit, authenticate, requireAdmin]),
  getAuditLogs
);

// 系统设置 - 需要超级管理员权限
router.get('/api/admin/settings',
  withMiddleware([normalRateLimit, authenticate, requireSuperAdmin]),
  getSettings
);

router.put('/api/admin/settings',
  withMiddleware([strictRateLimit, authenticate, requireSuperAdmin]),
  updateSettings
);

// 报表生成 - 需要管理员权限
router.get('/api/admin/reports/:type',
  withMiddleware([normalRateLimit, authenticate, requireAdmin]),
  generateReport
);

// ==================== 错误处理 ====================

/**
 * 404处理
 */
router.all('*', () => {
  return new Response(JSON.stringify({
    error: 'Not Found',
    message: '请求的端点不存在',
    code: 'NOT_FOUND'
  }), {
    status: 404,
    headers: { 'Content-Type': 'application/json' }
  });
});

// ==================== 中间件辅助函数 ====================

/**
 * 中间件包装器
 */
function withMiddleware(middlewares: Array<(request: RequestWithUser, env: Env, ctx: ExecutionContext) => Promise<Response | null>>) {
  return (handler: RouteHandler): RouteHandler => {
    return async (request: RequestWithUser, env: Env, ctx: ExecutionContext, params?: Record<string, string>) => {
      try {
        // 运行中间件
        const middlewareResult = await runMiddleware(middlewares, request, env, ctx);
        if (middlewareResult) {
          // 中间件返回了响应（通常是错误响应）
          return addRateLimitHeaders(middlewareResult, request.rateLimitInfo);
        }

        // 执行路由处理器
        const response = await handler(request, env, ctx, params);
        
        // 添加速率限制头
        return addRateLimitHeaders(response, request.rateLimitInfo);
        
      } catch (error) {
        console.error('Request handling error:', error);
        
        return new Response(JSON.stringify({
          error: 'Internal Server Error',
          message: '服务器内部错误',
          code: 'INTERNAL_ERROR',
          ...(env.NODE_ENV === 'development' && {
            details: error instanceof Error ? error.message : String(error)
          })
        }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    };
  };
}

// ==================== 主处理器 ====================

/**
 * Workers主处理函数
 */
export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    // 预处理请求
    const requestWithUser = request as RequestWithUser;
    
    try {
      // 处理CORS预检请求
      if (request.method === 'OPTIONS') {
        return new Response(null, {
          status: 204,
          headers: {
            'Access-Control-Allow-Origin': env.FRONTEND_URL || '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key, X-MFA-Token',
            'Access-Control-Max-Age': '86400'
          }
        });
      }

      // 路由处理
      const response = await router.handle(requestWithUser, env, ctx);
      
      // 应用CORS头
      return withCors(response, env);
      
    } catch (error) {
      console.error('Worker error:', error);
      
      // 返回通用错误响应
      const errorResponse = new Response(JSON.stringify({
        error: 'Internal Server Error',
        message: '服务器遇到了意外错误',
        code: 'WORKER_ERROR',
        timestamp: new Date().toISOString()
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
      
      return withCors(errorResponse, env);
    }
  },

  /**
   * 定时任务处理器（可选）
   */
  async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    console.log('Scheduled task triggered:', controller.cron);
    
    // 这里可以添加定时任务，比如：
    // - 清理过期的缓存
    // - 生成统计报表
    // - 发送摘要邮件等
    
    try {
      switch (controller.cron) {
        case '0 2 * * *': // 每天凌晨2点
          await cleanupExpiredData(env);
          break;
        case '0 8 * * 1': // 每周一早上8点
          await generateWeeklyReport(env);
          break;
        default:
          console.log('Unknown cron pattern:', controller.cron);
      }
    } catch (error) {
      console.error('Scheduled task error:', error);
    }
  }
};

// ==================== 定时任务函数 ====================

/**
 * 清理过期数据
 */
async function cleanupExpiredData(env: Env): Promise<void> {
  console.log('Starting data cleanup...');
  
  // 清理过期的速率限制记录
  // KV存储会自动过期，但这里可以做额外的清理工作
  
  // TODO: 实现具体的清理逻辑
  console.log('Data cleanup completed');
}

/**
 * 生成周报
 */
async function generateWeeklyReport(env: Env): Promise<void> {
  console.log('Generating weekly report...');
  
  // TODO: 实现周报生成逻辑
  // - 统计文章投稿数量
  // - 统计网站访问量
  // - 生成PDF报告
  // - 发送邮件给管理员
  
  console.log('Weekly report generated');
}

/**
 * 导出类型定义供其他模块使用
 */
export type { Env, RequestWithUser, RouteHandler } from '@/types';