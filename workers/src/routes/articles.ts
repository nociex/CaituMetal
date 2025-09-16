/**
 * 文章管理路由
 * 老梁出品，文章管理功能全面！
 */

import { nanoid } from 'nanoid';
import { DatabaseManager, generateUniqueSlug, paginate } from '@/utils/database';
import { validateData, ArticleSubmissionSchema, QueryParamsSchema, sanitizeHTML } from '@/utils/validation';
import { jsonResponse, successResponse, errorResponse } from '@/utils/cors';
import { logAdminAction } from '@/middleware/auth';
import type { 
  Env, 
  RequestWithUser, 
  RouteHandler,
  Article, 
  ArticleWithCategory,
  ArticleSubmissionRequest,
  ArticleListRequest
} from '@/types';

/**
 * 提交新文章 - 公开API
 */
export const submitArticle: RouteHandler = async (request, env, ctx) => {
  try {
    const requestData = await request.json();
    
    // 数据验证
    const validation = validateData(ArticleSubmissionSchema, requestData);
    if (!validation.success) {
      return errorResponse('数据验证失败', 400, 'VALIDATION_ERROR', validation.errors);
    }

    const data = validation.data!;
    const db = new DatabaseManager(env.DB);

    // 检查分类是否存在
    const category = await db.queryFirst(
      'SELECT id FROM categories WHERE slug = ? AND is_active = TRUE',
      [data.category]
    );

    if (!category) {
      return errorResponse('指定的文章分类不存在', 400, 'INVALID_CATEGORY');
    }

    // 生成UUID和slug
    const uuid = nanoid();
    const slug = await generateUniqueSlug(db, data.title);

    // 清理HTML内容
    const cleanContent = sanitizeHTML(data.content);
    
    // 自动生成摘要(如果没有提供)
    const excerpt = data.description || 
      cleanContent.replace(/<[^>]*>/g, '').substring(0, 200) + '...';

    // 插入文章记录
    const articleId = await db.insert(`
      INSERT INTO articles (
        uuid, title, slug, content, excerpt, author_name, author_email, 
        author_phone, author_bio, category_id, keywords, meta_description, 
        thumbnail_url, status, priority, featured, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      uuid,
      data.title,
      slug,
      cleanContent,
      excerpt,
      data.authorName,
      data.authorEmail,
      data.authorPhone || null,
      null, // author_bio 暂时为空
      category.id,
      data.keywords || null,
      data.description || null,
      data.thumbnailUrl || null,
      'pending', // 默认待审核
      0, // 默认优先级
      false, // 默认非推荐
      new Date().toISOString(),
      new Date().toISOString()
    ]);

    // 发送通知邮件给管理员
    if (env.ADMIN_EMAIL) {
      try {
        await sendNewArticleNotification(env, {
          articleId,
          title: data.title,
          authorName: data.authorName,
          authorEmail: data.authorEmail,
          category: data.category
        });
      } catch (error) {
        console.error('Failed to send notification email:', error);
        // 邮件发送失败不应该影响文章提交
      }
    }

    return successResponse({
      articleId: uuid,
      message: '文章提交成功！我们会在3个工作日内完成审核。'
    }, '文章提交成功', 201);

  } catch (error) {
    console.error('Article submission error:', error);
    return errorResponse('文章提交失败', 500, 'SUBMISSION_ERROR', {
      message: error.message
    });
  }
};

/**
 * 获取文章列表 - 公开API
 */
export const getArticles: RouteHandler = async (request, env, ctx) => {
  try {
    const url = new URL(request.url);
    const queryParams = Object.fromEntries(url.searchParams);
    
    // 验证查询参数
    const validation = validateData(QueryParamsSchema, queryParams);
    if (!validation.success) {
      return errorResponse('查询参数无效', 400, 'INVALID_PARAMS', validation.errors);
    }

    const params = validation.data!;
    const db = new DatabaseManager(env.DB);

    // 构建查询
    let baseQuery = db.table('articles')
      .select(`
        a.uuid, a.title, a.slug, a.excerpt, a.thumbnail_url, a.author_name,
        a.view_count, a.like_count, a.featured, a.published_at, a.created_at,
        c.name as category_name, c.slug as category_slug, c.color as category_color
      `)
      .from('articles a')
      .leftJoin('categories c', 'a.category_id = c.id')
      .where('a.status = ?', 'published')
      .orderBy(`a.${params.sortBy}`, params.sortOrder.toUpperCase() as 'ASC' | 'DESC');

    let countQuery = db.table('articles')
      .select('COUNT(*) as total')
      .from('articles a')
      .where('a.status = ?', 'published');

    // 添加过滤条件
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
        '(a.title LIKE ? OR a.excerpt LIKE ? OR a.keywords LIKE ?)',
        searchTerm, searchTerm, searchTerm
      );
      countQuery = countQuery.where(
        '(a.title LIKE ? OR a.excerpt LIKE ? OR a.keywords LIKE ?)',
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

    return successResponse({
      articles: result.data.map(article => ({
        ...article,
        category: {
          name: article.category_name,
          slug: article.category_slug,
          color: article.category_color
        }
      })),
      pagination: result.pagination
    });

  } catch (error) {
    console.error('Get articles error:', error);
    return errorResponse('获取文章列表失败', 500, 'FETCH_ERROR');
  }
};

/**
 * 获取单篇文章 - 公开API
 */
export const getArticleBySlug: RouteHandler = async (request, env, ctx, params) => {
  try {
    const slug = params?.slug;
    if (!slug) {
      return errorResponse('缺少文章标识', 400, 'MISSING_SLUG');
    }

    const db = new DatabaseManager(env.DB);
    
    const article = await db.queryFirst<ArticleWithCategory>(`
      SELECT 
        a.uuid, a.title, a.slug, a.content, a.excerpt, a.thumbnail_url, 
        a.author_name, a.author_bio, a.keywords, a.meta_description,
        a.view_count, a.like_count, a.featured, a.published_at, a.created_at,
        c.id as category_id, c.name as category_name, 
        c.slug as category_slug, c.color as category_color
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      WHERE a.slug = ? AND a.status = 'published'
    `, [slug]);

    if (!article) {
      return errorResponse('文章不存在', 404, 'ARTICLE_NOT_FOUND');
    }

    // 增加浏览量 (异步执行，不等待结果)
    ctx.waitUntil(
      db.update(
        'UPDATE articles SET view_count = view_count + 1 WHERE slug = ?',
        [slug]
      ).catch(error => console.error('Failed to update view count:', error))
    );

    // 格式化响应数据
    const responseData = {
      ...article,
      category: {
        id: article.category_id,
        name: article.category_name,
        slug: article.category_slug,
        color: article.category_color
      }
    };

    // 移除数据库字段
    delete responseData.category_id;
    delete responseData.category_name;
    delete responseData.category_slug;
    delete responseData.category_color;

    return successResponse(responseData);

  } catch (error) {
    console.error('Get article by slug error:', error);
    return errorResponse('获取文章失败', 500, 'FETCH_ERROR');
  }
};

/**
 * 获取推荐文章 - 公开API
 */
export const getFeaturedArticles: RouteHandler = async (request, env, ctx) => {
  try {
    const url = new URL(request.url);
    const limit = Math.min(parseInt(url.searchParams.get('limit') || '5'), 20);
    
    const db = new DatabaseManager(env.DB);
    
    const articles = await db.query<ArticleWithCategory>(`
      SELECT 
        a.uuid, a.title, a.slug, a.excerpt, a.thumbnail_url, a.author_name,
        a.view_count, a.like_count, a.published_at, a.created_at,
        c.name as category_name, c.slug as category_slug, c.color as category_color
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      WHERE a.status = 'published' AND a.featured = TRUE
      ORDER BY a.published_at DESC
      LIMIT ?
    `, [limit]);

    const responseData = articles.results?.map(article => ({
      ...article,
      category: {
        name: article.category_name,
        slug: article.category_slug,
        color: article.category_color
      }
    })) || [];

    return successResponse(responseData);

  } catch (error) {
    console.error('Get featured articles error:', error);
    return errorResponse('获取推荐文章失败', 500, 'FETCH_ERROR');
  }
};

/**
 * 获取相关文章 - 公开API
 */
export const getRelatedArticles: RouteHandler = async (request, env, ctx, params) => {
  try {
    const slug = params?.slug;
    if (!slug) {
      return errorResponse('缺少文章标识', 400, 'MISSING_SLUG');
    }

    const url = new URL(request.url);
    const limit = Math.min(parseInt(url.searchParams.get('limit') || '5'), 10);

    const db = new DatabaseManager(env.DB);
    
    // 先获取当前文章的分类
    const currentArticle = await db.queryFirst<{ category_id: number }>(
      'SELECT category_id FROM articles WHERE slug = ?',
      [slug]
    );

    if (!currentArticle) {
      return errorResponse('文章不存在', 404, 'ARTICLE_NOT_FOUND');
    }

    // 获取同分类的其他文章
    const relatedArticles = await db.query<ArticleWithCategory>(`
      SELECT 
        a.uuid, a.title, a.slug, a.excerpt, a.thumbnail_url, a.author_name,
        a.view_count, a.like_count, a.published_at,
        c.name as category_name, c.slug as category_slug, c.color as category_color
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      WHERE a.category_id = ? AND a.slug != ? AND a.status = 'published'
      ORDER BY a.published_at DESC
      LIMIT ?
    `, [currentArticle.category_id, slug, limit]);

    const responseData = relatedArticles.results?.map(article => ({
      ...article,
      category: {
        name: article.category_name,
        slug: article.category_slug,
        color: article.category_color
      }
    })) || [];

    return successResponse(responseData);

  } catch (error) {
    console.error('Get related articles error:', error);
    return errorResponse('获取相关文章失败', 500, 'FETCH_ERROR');
  }
};

/**
 * 文章点赞 - 公开API
 */
export const likeArticle: RouteHandler = async (request, env, ctx, params) => {
  try {
    const slug = params?.slug;
    if (!slug) {
      return errorResponse('缺少文章标识', 400, 'MISSING_SLUG');
    }

    const db = new DatabaseManager(env.DB);
    
    // 检查文章是否存在
    const article = await db.queryFirst<{ id: number, like_count: number }>(
      'SELECT id, like_count FROM articles WHERE slug = ? AND status = ?',
      [slug, 'published']
    );

    if (!article) {
      return errorResponse('文章不存在', 404, 'ARTICLE_NOT_FOUND');
    }

    // 增加点赞数
    const newLikeCount = article.like_count + 1;
    await db.update(
      'UPDATE articles SET like_count = ? WHERE id = ?',
      [newLikeCount, article.id]
    );

    return successResponse({
      likeCount: newLikeCount,
      message: '点赞成功'
    });

  } catch (error) {
    console.error('Like article error:', error);
    return errorResponse('点赞失败', 500, 'LIKE_ERROR');
  }
};

/**
 * 发送新文章通知邮件
 */
async function sendNewArticleNotification(env: Env, data: {
  articleId: number;
  title: string;
  authorName: string;
  authorEmail: string;
  category: string;
}) {
  // 这里实现邮件发送逻辑
  // 可以使用SendGrid、Mailgun等服务
  console.log('New article notification:', data);
  
  // 示例邮件内容
  const emailData = {
    to: env.ADMIN_EMAIL,
    subject: `新投稿待审核：${data.title}`,
    html: `
      <h2>新文章投稿通知</h2>
      <p><strong>文章标题：</strong>${data.title}</p>
      <p><strong>作者：</strong>${data.authorName} (${data.authorEmail})</p>
      <p><strong>分类：</strong>${data.category}</p>
      <p><strong>投稿时间：</strong>${new Date().toLocaleString('zh-CN')}</p>
      <hr>
      <p>请登录后台管理系统进行审核。</p>
      <p><a href="${env.FRONTEND_URL}/admin">前往审核</a></p>
    `
  };

  // 实际的邮件发送实现将在邮件工具模块中完成
}