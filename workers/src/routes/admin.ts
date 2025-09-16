/**
 * 管理员功能路由
 * 老梁出品，后台管理功能强大！
 */

import { DatabaseManager, paginate } from '@/utils/database';
import { validateData, AdminLoginSchema, ArticleUpdateSchema, QueryParamsSchema } from '@/utils/validation';
import { hashPassword, verifyPassword, generateToken, generateRefreshToken, isAccountLocked, calculateLockTime } from '@/utils/auth';
import { jsonResponse, successResponse, errorResponse } from '@/utils/cors';
import { logAdminAction } from '@/middleware/auth';
import type { 
  Env, 
  RequestWithUser, 
  RouteHandler,
  Admin, 
  Article,
  ArticleWithCategory,
  AdminLoginRequest,
  DashboardStats
} from '@/types';

/**
 * 管理员登录
 */
export const adminLogin: RouteHandler = async (request, env, ctx) => {
  try {
    const requestData = await request.json();
    
    // 数据验证
    const validation = validateData(AdminLoginSchema, requestData);
    if (!validation.success) {
      return errorResponse('登录数据无效', 400, 'VALIDATION_ERROR', validation.errors);
    }

    const { username, password, remember } = validation.data!;
    const db = new DatabaseManager(env.DB);
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const userAgent = request.headers.get('User-Agent') || 'unknown';

    // 查找管理员
    const admin = await db.queryFirst<Admin>(
      'SELECT * FROM admins WHERE username = ? AND is_active = TRUE',
      [username]
    );

    if (!admin) {
      return errorResponse('用户名或密码错误', 401, 'INVALID_CREDENTIALS');
    }

    // 检查账户锁定状态
    if (isAccountLocked(admin)) {
      return errorResponse('账户已被锁定，请稍后再试', 423, 'ACCOUNT_LOCKED', {
        lockedUntil: admin.locked_until
      });
    }

    // 验证密码
    const isValidPassword = await verifyPassword(password, admin.password_hash);
    
    if (!isValidPassword) {
      // 增加失败尝试次数
      const newAttempts = admin.login_attempts + 1;
      const lockUntil = calculateLockTime(newAttempts);
      
      await db.update(
        'UPDATE admins SET login_attempts = ?, locked_until = ?, updated_at = ? WHERE id = ?',
        [newAttempts, lockUntil?.toISOString() || null, new Date().toISOString(), admin.id]
      );

      return errorResponse('用户名或密码错误', 401, 'INVALID_CREDENTIALS', {
        attempts: newAttempts,
        maxAttempts: 5
      });
    }

    // 登录成功，重置失败次数
    await db.update(
      `UPDATE admins SET 
        login_attempts = 0, 
        locked_until = NULL, 
        last_login = ?, 
        last_ip = ?, 
        updated_at = ?
      WHERE id = ?`,
      [new Date().toISOString(), ip, new Date().toISOString(), admin.id]
    );

    // 生成令牌
    const tokenExpiry = remember ? 7 * 24 * 3600 : 3600; // 7天或1小时
    const token = await generateToken(admin, env, tokenExpiry);
    const refreshToken = await generateRefreshToken(admin, env);

    // 记录登录日志
    await db.insert(
      `INSERT INTO audit_logs (admin_id, action, target_type, ip_address, user_agent, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [admin.id, 'login', 'admin', ip, userAgent, new Date().toISOString()]
    );

    return successResponse({
      token,
      refreshToken,
      admin: {
        id: admin.id,
        username: admin.username,
        email: admin.email,
        display_name: admin.display_name,
        role: admin.role,
        avatar_url: admin.avatar_url
      },
      expiresIn: tokenExpiry
    }, '登录成功');

  } catch (error) {
    console.error('Admin login error:', error);
    return errorResponse('登录失败', 500, 'LOGIN_ERROR');
  }
};

/**
 * 刷新令牌
 */
export const refreshToken: RouteHandler = async (request, env, ctx) => {
  try {
    const { refreshToken } = await request.json();
    
    if (!refreshToken) {
      return errorResponse('缺少刷新令牌', 400, 'MISSING_REFRESH_TOKEN');
    }

    // 验证刷新令牌 (这里简化处理，实际应该有专门的验证逻辑)
    const payload = await verifyToken(refreshToken, env);
    
    if (!payload || payload.type !== 'refresh') {
      return errorResponse('无效的刷新令牌', 401, 'INVALID_REFRESH_TOKEN');
    }

    const db = new DatabaseManager(env.DB);
    const admin = await db.queryFirst<Admin>(
      'SELECT * FROM admins WHERE id = ? AND is_active = TRUE',
      [payload.sub]
    );

    if (!admin) {
      return errorResponse('用户不存在', 401, 'USER_NOT_FOUND');
    }

    // 生成新的访问令牌
    const newToken = await generateToken(admin, env);

    return successResponse({
      token: newToken,
      expiresIn: 3600
    }, '令牌刷新成功');

  } catch (error) {
    console.error('Token refresh error:', error);
    return errorResponse('令牌刷新失败', 500, 'TOKEN_REFRESH_ERROR');
  }
};

/**
 * 获取管理员文章列表
 */
export const getAdminArticles: RouteHandler = async (request, env, ctx) => {
  try {
    const url = new URL(request.url);
    const queryParams = Object.fromEntries(url.searchParams);
    
    const validation = validateData(QueryParamsSchema, queryParams);
    if (!validation.success) {
      return errorResponse('查询参数无效', 400, 'INVALID_PARAMS', validation.errors);
    }

    const params = validation.data!;
    const db = new DatabaseManager(env.DB);

    // 构建查询 - 管理员可以看到所有状态的文章
    let baseQuery = db.table('articles')
      .select(`
        a.id, a.uuid, a.title, a.slug, a.excerpt, a.thumbnail_url, 
        a.author_name, a.author_email, a.status, a.priority, a.featured,
        a.view_count, a.like_count, a.created_at, a.updated_at, a.published_at,
        c.name as category_name, c.slug as category_slug, c.color as category_color,
        r.display_name as reviewer_name
      `)
      .from('articles a')
      .leftJoin('categories c', 'a.category_id = c.id')
      .leftJoin('admins r', 'a.reviewer_id = r.id')
      .orderBy(`a.${params.sortBy}`, params.sortOrder.toUpperCase() as 'ASC' | 'DESC');

    let countQuery = db.table('articles')
      .select('COUNT(*) as total')
      .from('articles a');

    // 添加过滤条件
    if (params.status) {
      baseQuery = baseQuery.where('a.status = ?', params.status);
      countQuery = countQuery.where('a.status = ?', params.status);
    }

    if (params.category) {
      baseQuery = baseQuery.where('c.slug = ?', params.category);
      countQuery = countQuery
        .leftJoin('categories c', 'a.category_id = c.id')
        .where('c.slug = ?', params.category);
    }

    if (params.featured !== undefined) {
      baseQuery = baseQuery.where('a.featured = ?', params.featured);
      countQuery = countQuery.where('a.featured = ?', params.featured);
    }

    if (params.search) {
      const searchTerm = `%${params.search}%`;
      baseQuery = baseQuery.where(
        '(a.title LIKE ? OR a.author_name LIKE ? OR a.author_email LIKE ?)',
        searchTerm, searchTerm, searchTerm
      );
      countQuery = countQuery.where(
        '(a.title LIKE ? OR a.author_name LIKE ? OR a.author_email LIKE ?)',
        searchTerm, searchTerm, searchTerm
      );
    }

    // 执行分页查询
    const result = await paginate<ArticleWithCategory>(
      db,
      baseQuery,
      countQuery,
      { page: params.page, limit: params.limit }
    );

    const responseData = result.data.map(article => ({
      ...article,
      category: {
        name: article.category_name,
        slug: article.category_slug,
        color: article.category_color
      },
      reviewer: article.reviewer_name
    }));

    return successResponse({
      articles: responseData,
      pagination: result.pagination
    });

  } catch (error) {
    console.error('Get admin articles error:', error);
    return errorResponse('获取文章列表失败', 500, 'FETCH_ERROR');
  }
};

/**
 * 获取单篇文章详情 (管理员视图)
 */
export const getAdminArticle: RouteHandler = async (request, env, ctx, params) => {
  try {
    const articleId = params?.id;
    if (!articleId) {
      return errorResponse('缺少文章ID', 400, 'MISSING_ARTICLE_ID');
    }

    const db = new DatabaseManager(env.DB);
    
    const article = await db.queryFirst<ArticleWithCategory>(`
      SELECT 
        a.*, 
        c.name as category_name, c.slug as category_slug,
        r.display_name as reviewer_name
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN admins r ON a.reviewer_id = r.id
      WHERE a.id = ? OR a.uuid = ?
    `, [articleId, articleId]);

    if (!article) {
      return errorResponse('文章不存在', 404, 'ARTICLE_NOT_FOUND');
    }

    const responseData = {
      ...article,
      category: {
        id: article.category_id,
        name: article.category_name,
        slug: article.category_slug
      },
      reviewer: article.reviewer_name
    };

    return successResponse(responseData);

  } catch (error) {
    console.error('Get admin article error:', error);
    return errorResponse('获取文章详情失败', 500, 'FETCH_ERROR');
  }
};

/**
 * 更新文章
 */
export const updateArticle: RouteHandler = async (request, env, ctx, params) => {
  try {
    const articleId = params?.id;
    if (!articleId) {
      return errorResponse('缺少文章ID', 400, 'MISSING_ARTICLE_ID');
    }

    const requestData = await request.json();
    const validation = validateData(ArticleUpdateSchema, requestData);
    if (!validation.success) {
      return errorResponse('更新数据无效', 400, 'VALIDATION_ERROR', validation.errors);
    }

    const data = validation.data!;
    const db = new DatabaseManager(env.DB);
    const adminId = (request as RequestWithUser).user?.sub;

    // 获取原文章数据
    const originalArticle = await db.queryFirst<Article>(
      'SELECT * FROM articles WHERE id = ? OR uuid = ?',
      [articleId, articleId]
    );

    if (!originalArticle) {
      return errorResponse('文章不存在', 404, 'ARTICLE_NOT_FOUND');
    }

    // 构建更新数据
    const updateData: any = {
      updated_at: new Date().toISOString()
    };

    // 只更新提供的字段
    Object.keys(data).forEach(key => {
      if (data[key] !== undefined) {
        if (key === 'tags' && Array.isArray(data[key])) {
          updateData[key] = JSON.stringify(data[key]);
        } else {
          updateData[key] = data[key];
        }
      }
    });

    // 如果状态改变，记录审核信息
    if (data.status && data.status !== originalArticle.status) {
      updateData.reviewer_id = adminId;
      updateData.reviewed_at = new Date().toISOString();
      
      if (data.status === 'published') {
        updateData.published_at = new Date().toISOString();
      }
    }

    // 执行更新
    const changes = await db.update(
      `UPDATE articles SET ${Object.keys(updateData).map(key => `${key} = ?`).join(', ')} WHERE id = ?`,
      [...Object.values(updateData), originalArticle.id]
    );

    if (changes === 0) {
      return errorResponse('文章更新失败', 500, 'UPDATE_FAILED');
    }

    // 记录操作日志
    await logAdminAction('update', 'article')(request as RequestWithUser, env, originalArticle.id.toString(), originalArticle, updateData);

    // 发送状态变更通知邮件
    if (data.status && data.status !== originalArticle.status) {
      await sendStatusChangeNotification(env, originalArticle, data.status, data.review_notes);
    }

    return successResponse({ 
      message: '文章更新成功',
      articleId: originalArticle.uuid 
    });

  } catch (error) {
    console.error('Update article error:', error);
    return errorResponse('文章更新失败', 500, 'UPDATE_ERROR');
  }
};

/**
 * 批准文章
 */
export const approveArticle: RouteHandler = async (request, env, ctx, params) => {
  try {
    const articleId = params?.id;
    if (!articleId) {
      return errorResponse('缺少文章ID', 400, 'MISSING_ARTICLE_ID');
    }

    const { reviewNotes } = await request.json() || {};
    const db = new DatabaseManager(env.DB);
    const adminId = (request as RequestWithUser).user?.sub;

    // 获取文章
    const article = await db.queryFirst<Article>(
      'SELECT * FROM articles WHERE id = ? OR uuid = ?',
      [articleId, articleId]
    );

    if (!article) {
      return errorResponse('文章不存在', 404, 'ARTICLE_NOT_FOUND');
    }

    if (article.status !== 'pending') {
      return errorResponse('只能批准待审核的文章', 400, 'INVALID_STATUS');
    }

    // 更新状态为已批准
    await db.update(
      `UPDATE articles SET 
        status = 'approved', 
        reviewer_id = ?, 
        review_notes = ?,
        reviewed_at = ?,
        updated_at = ?
      WHERE id = ?`,
      [adminId, reviewNotes || null, new Date().toISOString(), new Date().toISOString(), article.id]
    );

    // 记录操作日志
    await logAdminAction('approve', 'article')(request as RequestWithUser, env, article.id.toString());

    // 发送通知邮件给作者
    await sendStatusChangeNotification(env, article, 'approved', reviewNotes);

    return successResponse({ message: '文章已批准' });

  } catch (error) {
    console.error('Approve article error:', error);
    return errorResponse('文章批准失败', 500, 'APPROVE_ERROR');
  }
};

/**
 * 拒绝文章
 */
export const rejectArticle: RouteHandler = async (request, env, ctx, params) => {
  try {
    const articleId = params?.id;
    if (!articleId) {
      return errorResponse('缺少文章ID', 400, 'MISSING_ARTICLE_ID');
    }

    const { reviewNotes } = await request.json() || {};
    const db = new DatabaseManager(env.DB);
    const adminId = (request as RequestWithUser).user?.sub;

    if (!reviewNotes) {
      return errorResponse('拒绝文章必须提供原因', 400, 'MISSING_REVIEW_NOTES');
    }

    // 获取文章
    const article = await db.queryFirst<Article>(
      'SELECT * FROM articles WHERE id = ? OR uuid = ?',
      [articleId, articleId]
    );

    if (!article) {
      return errorResponse('文章不存在', 404, 'ARTICLE_NOT_FOUND');
    }

    if (article.status !== 'pending') {
      return errorResponse('只能拒绝待审核的文章', 400, 'INVALID_STATUS');
    }

    // 更新状态为已拒绝
    await db.update(
      `UPDATE articles SET 
        status = 'rejected', 
        reviewer_id = ?, 
        review_notes = ?,
        reviewed_at = ?,
        updated_at = ?
      WHERE id = ?`,
      [adminId, reviewNotes, new Date().toISOString(), new Date().toISOString(), article.id]
    );

    // 记录操作日志
    await logAdminAction('reject', 'article')(request as RequestWithUser, env, article.id.toString());

    // 发送通知邮件给作者
    await sendStatusChangeNotification(env, article, 'rejected', reviewNotes);

    return successResponse({ message: '文章已拒绝' });

  } catch (error) {
    console.error('Reject article error:', error);
    return errorResponse('文章拒绝失败', 500, 'REJECT_ERROR');
  }
};

/**
 * 发布文章
 */
export const publishArticle: RouteHandler = async (request, env, ctx, params) => {
  try {
    const articleId = params?.id;
    if (!articleId) {
      return errorResponse('缺少文章ID', 400, 'MISSING_ARTICLE_ID');
    }

    const db = new DatabaseManager(env.DB);
    const adminId = (request as RequestWithUser).user?.sub;

    // 获取文章
    const article = await db.queryFirst<Article>(
      'SELECT * FROM articles WHERE id = ? OR uuid = ?',
      [articleId, articleId]
    );

    if (!article) {
      return errorResponse('文章不存在', 404, 'ARTICLE_NOT_FOUND');
    }

    if (article.status !== 'approved') {
      return errorResponse('只能发布已批准的文章', 400, 'INVALID_STATUS');
    }

    // 更新状态为已发布
    const articleUrl = `${env.FRONTEND_URL}/articles/${article.slug}`;
    await db.update(
      `UPDATE articles SET 
        status = 'published',
        published_at = ?,
        article_url = ?,
        updated_at = ?
      WHERE id = ?`,
      [new Date().toISOString(), articleUrl, new Date().toISOString(), article.id]
    );

    // 记录操作日志
    await logAdminAction('publish', 'article')(request as RequestWithUser, env, article.id.toString());

    // 触发GitHub发布流程 (如果配置了)
    if (env.GITHUB_TOKEN && env.GITHUB_REPO) {
      ctx.waitUntil(triggerGitHubPublish(env, article));
    }

    // 发送通知邮件给作者
    await sendStatusChangeNotification(env, article, 'published', undefined, articleUrl);

    return successResponse({ 
      message: '文章已发布',
      articleUrl 
    });

  } catch (error) {
    console.error('Publish article error:', error);
    return errorResponse('文章发布失败', 500, 'PUBLISH_ERROR');
  }
};

/**
 * 删除文章
 */
export const deleteArticle: RouteHandler = async (request, env, ctx, params) => {
  try {
    const articleId = params?.id;
    if (!articleId) {
      return errorResponse('缺少文章ID', 400, 'MISSING_ARTICLE_ID');
    }

    const db = new DatabaseManager(env.DB);

    // 获取文章信息
    const article = await db.queryFirst<Article>(
      'SELECT * FROM articles WHERE id = ? OR uuid = ?',
      [articleId, articleId]
    );

    if (!article) {
      return errorResponse('文章不存在', 404, 'ARTICLE_NOT_FOUND');
    }

    // 删除文章
    const deleted = await db.delete(
      'DELETE FROM articles WHERE id = ?',
      [article.id]
    );

    if (deleted === 0) {
      return errorResponse('文章删除失败', 500, 'DELETE_FAILED');
    }

    // 记录操作日志
    await logAdminAction('delete', 'article')(request as RequestWithUser, env, article.id.toString());

    return successResponse({ message: '文章已删除' });

  } catch (error) {
    console.error('Delete article error:', error);
    return errorResponse('文章删除失败', 500, 'DELETE_ERROR');
  }
};

/**
 * 获取仪表板统计数据
 */
export const getDashboardStats: RouteHandler = async (request, env, ctx) => {
  try {
    const db = new DatabaseManager(env.DB);

    // 获取文章统计
    const articleStats = await db.query<{ status: string; count: number }>(`
      SELECT status, COUNT(*) as count 
      FROM articles 
      GROUP BY status
    `);

    const stats: any = {
      totalArticles: 0,
      pendingArticles: 0,
      approvedArticles: 0,
      publishedArticles: 0,
      rejectedArticles: 0
    };

    articleStats.results?.forEach(stat => {
      stats.totalArticles += stat.count;
      switch (stat.status) {
        case 'pending':
          stats.pendingArticles = stat.count;
          break;
        case 'approved':
          stats.approvedArticles = stat.count;
          break;
        case 'published':
          stats.publishedArticles = stat.count;
          break;
        case 'rejected':
          stats.rejectedArticles = stat.count;
          break;
      }
    });

    // 获取总浏览量
    const viewStats = await db.queryFirst<{ totalViews: number }>(`
      SELECT SUM(view_count) as totalViews FROM articles WHERE status = 'published'
    `);
    stats.totalViews = viewStats?.totalViews || 0;

    // 获取作者数量
    const authorStats = await db.queryFirst<{ totalAuthors: number }>(`
      SELECT COUNT(DISTINCT author_email) as totalAuthors FROM articles
    `);
    stats.totalAuthors = authorStats?.totalAuthors || 0;

    // 获取最近提交
    const recentSubmissions = await db.query<any>(`
      SELECT id, title, author_name, created_at, status
      FROM articles 
      ORDER BY created_at DESC 
      LIMIT 10
    `);
    stats.recentSubmissions = recentSubmissions.results || [];

    // 获取热门文章
    const popularArticles = await db.query<any>(`
      SELECT id, title, view_count, like_count
      FROM articles 
      WHERE status = 'published'
      ORDER BY view_count DESC 
      LIMIT 10
    `);
    stats.popularArticles = popularArticles.results || [];

    // 获取分类统计
    const categoryStats = await db.query<any>(`
      SELECT c.name as category, COUNT(a.id) as count,
        ROUND(COUNT(a.id) * 100.0 / (SELECT COUNT(*) FROM articles), 2) as percentage
      FROM categories c
      LEFT JOIN articles a ON c.id = a.category_id
      GROUP BY c.id, c.name
      ORDER BY count DESC
    `);
    stats.categoryStats = categoryStats.results || [];

    return successResponse(stats);

  } catch (error) {
    console.error('Get dashboard stats error:', error);
    return errorResponse('获取统计数据失败', 500, 'STATS_ERROR');
  }
};

/**
 * 发送状态变更通知
 */
async function sendStatusChangeNotification(
  env: Env,
  article: Article,
  newStatus: string,
  reviewNotes?: string,
  articleUrl?: string
) {
  // 实现邮件发送逻辑
  console.log('Status change notification:', {
    articleId: article.id,
    title: article.title,
    author: article.author_email,
    status: newStatus,
    reviewNotes,
    articleUrl
  });
}

/**
 * 触发GitHub发布
 */
async function triggerGitHubPublish(env: Env, article: Article) {
  try {
    // 实现GitHub集成逻辑
    console.log('Triggering GitHub publish:', article.title);
  } catch (error) {
    console.error('GitHub publish error:', error);
  }
}