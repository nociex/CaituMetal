/**
 * 彩途金属网站 - TypeScript类型定义
 * 老梁出品，类型安全第一！
 */

// ================================
// 环境变量类型
// ================================
export interface Env {
  // D1 数据库
  DB: D1Database;
  
  // KV 存储
  CACHE_KV: KVNamespace;
  RATE_LIMIT_KV: KVNamespace;
  
  // R2 对象存储 (可选)
  STORAGE?: R2Bucket;
  
  // 环境变量
  ENVIRONMENT: string;
  API_BASE_URL: string;
  FRONTEND_URL: string;
  GITHUB_REPO: string;
  
  // 密钥 (通过 wrangler secret 设置)
  JWT_SECRET: string;
  ADMIN_TOKEN: string;
  GITHUB_TOKEN: string;
  GITHUB_WEBHOOK_SECRET: string;
  
  // 邮件配置
  SENDGRID_API_KEY?: string;
  SMTP_HOST?: string;
  SMTP_USER?: string;
  SMTP_PASS?: string;
  ADMIN_EMAIL?: string;
}

// ================================
// 数据库模型类型
// ================================

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  color?: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Admin {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  salt: string;
  role: 'super_admin' | 'admin' | 'editor' | 'viewer';
  permissions?: string; // JSON
  is_active: boolean;
  display_name?: string;
  avatar_url?: string;
  phone?: string;
  last_login?: string;
  last_ip?: string;
  login_attempts: number;
  locked_until?: string;
  created_at: string;
  updated_at: string;
}

export interface Article {
  id: number;
  uuid: string;
  title: string;
  slug?: string;
  content: string;
  excerpt?: string;
  thumbnail_url?: string;
  author_name: string;
  author_email: string;
  author_phone?: string;
  author_bio?: string;
  category_id: number;
  tags?: string; // JSON
  keywords?: string;
  meta_description?: string;
  status: 'draft' | 'pending' | 'approved' | 'published' | 'rejected';
  priority: number;
  featured: boolean;
  reviewer_id?: number;
  review_notes?: string;
  reviewed_at?: string;
  published_at?: string;
  article_url?: string;
  view_count: number;
  like_count: number;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: number;
  admin_id?: number;
  action: string;
  target_type: string;
  target_id?: number;
  old_values?: string; // JSON
  new_values?: string; // JSON
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

export interface Setting {
  id: number;
  key: string;
  value?: string;
  description?: string;
  type: 'string' | 'number' | 'boolean' | 'json';
  category: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface ErrorLog {
  id: number;
  message: string;
  stack?: string;
  context?: string; // JSON
  ip_address?: string;
  user_agent?: string;
  severity: 'error' | 'warning' | 'critical';
  resolved: boolean;
  created_at: string;
}

// ================================
// API 请求/响应类型
// ================================

// 文章提交
export interface ArticleSubmissionRequest {
  title: string;
  content: string;
  authorName: string;
  authorEmail: string;
  authorPhone?: string;
  category: string; // category slug
  keywords?: string;
  description?: string;
  thumbnailUrl?: string;
}

export interface ArticleSubmissionResponse {
  success: boolean;
  message: string;
  articleId?: string;
  error?: string;
}

// 文章列表查询
export interface ArticleListRequest {
  page?: number;
  limit?: number;
  category?: string;
  status?: string;
  featured?: boolean;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ArticleListResponse {
  success: boolean;
  data: ArticleWithCategory[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface ArticleWithCategory extends Omit<Article, 'category_id'> {
  category: Pick<Category, 'id' | 'name' | 'slug' | 'color'>;
}

// 管理员认证
export interface AdminLoginRequest {
  username: string;
  password: string;
  remember?: boolean;
}

export interface AdminLoginResponse {
  success: boolean;
  token?: string;
  refreshToken?: string;
  admin?: Pick<Admin, 'id' | 'username' | 'email' | 'display_name' | 'role'>;
  error?: string;
}

export interface TokenRefreshRequest {
  refreshToken: string;
}

export interface TokenRefreshResponse {
  success: boolean;
  token?: string;
  error?: string;
}

// 文章管理
export interface ArticleUpdateRequest {
  title?: string;
  content?: string;
  excerpt?: string;
  thumbnail_url?: string;
  category_id?: number;
  tags?: string[];
  keywords?: string;
  meta_description?: string;
  status?: Article['status'];
  priority?: number;
  featured?: boolean;
  review_notes?: string;
}

export interface ArticleApprovalRequest {
  reviewNotes?: string;
}

export interface ArticlePublishRequest {
  publishNow?: boolean;
  scheduledAt?: string;
}

// 统计数据
export interface DashboardStats {
  totalArticles: number;
  pendingArticles: number;
  approvedArticles: number;
  publishedArticles: number;
  totalViews: number;
  totalAuthors: number;
  recentSubmissions: Array<{
    id: number;
    title: string;
    author_name: string;
    created_at: string;
    status: string;
  }>;
  popularArticles: Array<{
    id: number;
    title: string;
    view_count: number;
    like_count: number;
  }>;
  categoryStats: Array<{
    category: string;
    count: number;
    percentage: number;
  }>;
}

// ================================
// JWT Payload 类型
// ================================
export interface JWTPayload {
  sub: string; // admin ID
  username: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

// ================================
// 中间件类型
// ================================
export interface RequestWithUser extends Request {
  user?: JWTPayload;
}

export interface RateLimitInfo {
  count: number;
  resetTime: number;
  remaining: number;
}

// ================================
// 邮件类型
// ================================
export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export interface EmailNotification {
  type: 'new_submission' | 'article_approved' | 'article_rejected' | 'article_published' | 'critical_error';
  to?: string;
  articleId?: number;
  articleTitle?: string;
  authorName?: string;
  authorEmail?: string;
  reviewNotes?: string;
  articleUrl?: string;
  error?: any;
}

// ================================
// GitHub 集成类型
// ================================
export interface GitHubFileCreation {
  path: string;
  content: string;
  message: string;
  branch?: string;
}

export interface GitHubWebhookPayload {
  action: string;
  article_id?: number;
  data?: any;
}

// ================================
// 缓存类型
// ================================
export interface CacheOptions {
  ttl?: number; // seconds
  tags?: string[];
}

export interface CacheKey {
  prefix: string;
  identifier: string;
  version?: string;
}

// ================================
// 验证 Schema 类型
// ================================
export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ValidationResult<T> {
  success: boolean;
  data?: T;
  errors?: ValidationError[];
}

// ================================
// API 响应包装类型
// ================================
export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  code?: string;
  timestamp?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface APIListResponse<T = any> extends APIResponse<T[]> {
  pagination?: PaginationMeta;
}

// ================================
// 错误类型
// ================================
export class APIError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string,
    public details?: any
  ) {
    super(message);
    this.name = 'APIError';
  }
}

export class ValidationError extends APIError {
  constructor(message: string, public errors: ValidationError[]) {
    super(message, 400, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends APIError {
  constructor(message: string = 'Authentication required') {
    super(message, 401, 'AUTHENTICATION_ERROR');
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends APIError {
  constructor(message: string = 'Insufficient permissions') {
    super(message, 403, 'AUTHORIZATION_ERROR');
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends APIError {
  constructor(message: string = 'Resource not found') {
    super(message, 404, 'NOT_FOUND_ERROR');
    this.name = 'NotFoundError';
  }
}

export class RateLimitError extends APIError {
  constructor(message: string = 'Rate limit exceeded', public retryAfter: number = 60) {
    super(message, 429, 'RATE_LIMIT_ERROR');
    this.name = 'RateLimitError';
  }
}

// ================================
// 工具函数类型
// ================================
export type DatabaseResult<T> = {
  success: boolean;
  results?: T[];
  meta: {
    last_row_id?: number;
    changes: number;
    duration: number;
  };
};

export type RouteHandler = (
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  params?: Record<string, string>
) => Promise<Response>;

export type Middleware = (
  request: RequestWithUser,
  env: Env,
  ctx: ExecutionContext
) => Promise<Response | null>;

// ================================
// 常量类型
// ================================
export const ARTICLE_STATUS = {
  DRAFT: 'draft',
  PENDING: 'pending', 
  APPROVED: 'approved',
  PUBLISHED: 'published',
  REJECTED: 'rejected'
} as const;

export const ADMIN_ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  EDITOR: 'editor',
  VIEWER: 'viewer'
} as const;

export const CACHE_PREFIXES = {
  ARTICLES: 'articles',
  CATEGORIES: 'categories',
  SETTINGS: 'settings',
  STATS: 'stats'
} as const;

export type ArticleStatus = typeof ARTICLE_STATUS[keyof typeof ARTICLE_STATUS];
export type AdminRole = typeof ADMIN_ROLES[keyof typeof ADMIN_ROLES];
export type CachePrefix = typeof CACHE_PREFIXES[keyof typeof CACHE_PREFIXES];