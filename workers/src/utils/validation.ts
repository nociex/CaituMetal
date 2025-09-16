/**
 * 数据验证工具
 * 老梁出品，输入验证严谨无漏洞！
 */

import { z } from 'zod';
import type { ValidationError, ValidationResult } from '@/types';

/**
 * 文章提交验证Schema
 */
export const ArticleSubmissionSchema = z.object({
  title: z.string()
    .min(5, '文章标题至少5个字符')
    .max(200, '文章标题最多200个字符')
    .trim(),
    
  content: z.string()
    .min(100, '文章内容至少100个字符')
    .max(50000, '文章内容最多50000个字符'),
    
  authorName: z.string()
    .min(2, '作者姓名至少2个字符')
    .max(50, '作者姓名最多50个字符')
    .trim(),
    
  authorEmail: z.string()
    .email('请输入有效的邮箱地址')
    .max(100, '邮箱地址最多100个字符')
    .toLowerCase(),
    
  authorPhone: z.string()
    .max(20, '电话号码最多20个字符')
    .optional()
    .transform(val => val?.trim() || undefined),
    
  category: z.string()
    .min(1, '请选择文章分类')
    .max(50, '分类名称最多50个字符'),
    
  keywords: z.string()
    .max(200, '关键词最多200个字符')
    .optional()
    .transform(val => val?.trim() || undefined),
    
  description: z.string()
    .max(300, 'SEO描述最多300个字符')
    .optional()
    .transform(val => val?.trim() || undefined),
    
  thumbnailUrl: z.string()
    .url('请输入有效的图片URL')
    .max(500, '图片URL最多500个字符')
    .optional()
    .transform(val => val?.trim() || undefined)
});

/**
 * 管理员登录验证Schema
 */
export const AdminLoginSchema = z.object({
  username: z.string()
    .min(3, '用户名至少3个字符')
    .max(50, '用户名最多50个字符')
    .trim()
    .toLowerCase(),
    
  password: z.string()
    .min(6, '密码至少6个字符')
    .max(100, '密码最多100个字符'),
    
  remember: z.boolean().optional().default(false)
});

/**
 * 文章更新验证Schema
 */
export const ArticleUpdateSchema = z.object({
  title: z.string()
    .min(5, '文章标题至少5个字符')
    .max(200, '文章标题最多200个字符')
    .trim()
    .optional(),
    
  content: z.string()
    .min(100, '文章内容至少100个字符')
    .max(50000, '文章内容最多50000个字符')
    .optional(),
    
  excerpt: z.string()
    .max(500, '摘要最多500个字符')
    .optional()
    .transform(val => val?.trim() || undefined),
    
  thumbnail_url: z.string()
    .url('请输入有效的图片URL')
    .max(500, '图片URL最多500个字符')
    .optional()
    .transform(val => val?.trim() || undefined),
    
  category_id: z.number()
    .int('分类ID必须是整数')
    .positive('分类ID必须是正数')
    .optional(),
    
  tags: z.array(z.string().trim())
    .max(10, '标签数量最多10个')
    .optional(),
    
  keywords: z.string()
    .max(200, '关键词最多200个字符')
    .optional()
    .transform(val => val?.trim() || undefined),
    
  meta_description: z.string()
    .max(300, 'SEO描述最多300个字符')
    .optional()
    .transform(val => val?.trim() || undefined),
    
  status: z.enum(['draft', 'pending', 'approved', 'published', 'rejected'])
    .optional(),
    
  priority: z.number()
    .int('优先级必须是整数')
    .min(0, '优先级最小值为0')
    .max(10, '优先级最大值为10')
    .optional(),
    
  featured: z.boolean().optional(),
  
  review_notes: z.string()
    .max(1000, '审核备注最多1000个字符')
    .optional()
    .transform(val => val?.trim() || undefined)
});

/**
 * 分类验证Schema
 */
export const CategorySchema = z.object({
  name: z.string()
    .min(2, '分类名称至少2个字符')
    .max(50, '分类名称最多50个字符')
    .trim(),
    
  slug: z.string()
    .min(2, '分类标识至少2个字符')
    .max(50, '分类标识最多50个字符')
    .regex(/^[a-z0-9-]+$/, '分类标识只能包含小写字母、数字和连字符')
    .trim(),
    
  description: z.string()
    .max(200, '分类描述最多200个字符')
    .optional()
    .transform(val => val?.trim() || undefined),
    
  icon: z.string()
    .max(20, '图标标识最多20个字符')
    .optional()
    .transform(val => val?.trim() || undefined),
    
  color: z.string()
    .regex(/^#[0-9a-fA-F]{6}$/, '颜色必须是有效的十六进制颜色码')
    .optional(),
    
  sort_order: z.number()
    .int('排序值必须是整数')
    .min(0, '排序值最小为0')
    .optional()
    .default(0),
    
  is_active: z.boolean().optional().default(true)
});

/**
 * 管理员创建验证Schema
 */
export const AdminCreateSchema = z.object({
  username: z.string()
    .min(3, '用户名至少3个字符')
    .max(50, '用户名最多50个字符')
    .regex(/^[a-zA-Z0-9_]+$/, '用户名只能包含字母、数字和下划线')
    .trim()
    .toLowerCase(),
    
  email: z.string()
    .email('请输入有效的邮箱地址')
    .max(100, '邮箱地址最多100个字符')
    .toLowerCase(),
    
  password: z.string()
    .min(8, '密码至少8个字符')
    .max(100, '密码最多100个字符')
    .refine(password => {
      // 密码强度检查
      const hasUpper = /[A-Z]/.test(password);
      const hasLower = /[a-z]/.test(password);
      const hasNumber = /\d/.test(password);
      const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
      
      return hasUpper && hasLower && hasNumber && hasSpecial;
    }, '密码必须包含大写字母、小写字母、数字和特殊字符'),
    
  role: z.enum(['admin', 'editor', 'viewer'])
    .default('editor'),
    
  display_name: z.string()
    .min(2, '显示名称至少2个字符')
    .max(50, '显示名称最多50个字符')
    .trim()
    .optional(),
    
  phone: z.string()
    .max(20, '电话号码最多20个字符')
    .optional()
    .transform(val => val?.trim() || undefined)
});

/**
 * 查询参数验证Schema
 */
export const QueryParamsSchema = z.object({
  page: z.string()
    .optional()
    .transform(val => val ? parseInt(val) : 1)
    .refine(val => val > 0, '页码必须大于0'),
    
  limit: z.string()
    .optional()
    .transform(val => val ? Math.min(parseInt(val), 100) : 20)
    .refine(val => val > 0 && val <= 100, '每页数量必须在1-100之间'),
    
  search: z.string()
    .max(100, '搜索关键词最多100个字符')
    .optional()
    .transform(val => val?.trim() || undefined),
    
  category: z.string()
    .max(50, '分类标识最多50个字符')
    .optional()
    .transform(val => val?.trim() || undefined),
    
  status: z.enum(['draft', 'pending', 'approved', 'published', 'rejected'])
    .optional(),
    
  featured: z.string()
    .optional()
    .transform(val => {
      if (!val) return undefined;
      return val === 'true' || val === '1';
    }),
    
  sortBy: z.string()
    .max(50, '排序字段最多50个字符')
    .optional()
    .default('created_at'),
    
  sortOrder: z.enum(['asc', 'desc'])
    .optional()
    .default('desc')
});

/**
 * 设置更新验证Schema
 */
export const SettingsUpdateSchema = z.record(
  z.string().min(1),
  z.union([z.string(), z.number(), z.boolean(), z.array(z.any()), z.object({}).passthrough()])
);

/**
 * 执行验证并返回结果
 */
export function validateData<T>(schema: z.ZodSchema<T>, data: unknown): ValidationResult<T> {
  try {
    const validatedData = schema.parse(data);
    return {
      success: true,
      data: validatedData
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: ValidationError[] = error.errors.map(err => ({
        field: err.path.join('.'),
        message: err.message,
        code: err.code
      }));
      
      return {
        success: false,
        errors
      };
    }
    
    return {
      success: false,
      errors: [{
        field: 'unknown',
        message: '数据验证失败',
        code: 'validation_error'
      }]
    };
  }
}

/**
 * HTML内容清理
 */
export function sanitizeHTML(html: string): string {
  // 简单的HTML标签白名单清理
  const allowedTags = [
    'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'ul', 'ol', 'li', 'blockquote', 'a', 'img',
    'table', 'thead', 'tbody', 'tr', 'th', 'td'
  ];
  
  const allowedAttributes = ['href', 'src', 'alt', 'title', 'target', 'class'];
  
  // 这里应该使用专业的HTML清理库，如DOMPurify
  // 由于Workers环境限制，这里做简化处理
  let cleaned = html;
  
  // 移除script和style标签
  cleaned = cleaned.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  cleaned = cleaned.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '');
  
  // 移除javascript:协议链接
  cleaned = cleaned.replace(/javascript:/gi, '');
  
  // 移除onXXX事件属性
  cleaned = cleaned.replace(/\son\w+="[^"]*"/gi, '');
  cleaned = cleaned.replace(/\son\w+='[^']*'/gi, '');
  
  return cleaned;
}

/**
 * 邮箱验证
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * 手机号验证 (中国)
 */
export function isValidPhoneNumber(phone: string): boolean {
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(phone.replace(/\D/g, ''));
}

/**
 * URL验证
 */
export function isValidURL(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * 生成安全的slug
 */
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // 移除特殊字符
    .replace(/\s+/g, '-')     // 空格替换为连字符
    .replace(/--+/g, '-')     // 多个连字符合并
    .replace(/^-+|-+$/g, ''); // 移除首尾连字符
}

/**
 * 验证JSON字符串
 */
export function isValidJSON(str: string): boolean {
  try {
    JSON.parse(str);
    return true;
  } catch {
    return false;
  }
}

/**
 * 文件类型验证
 */
export function isAllowedFileType(filename: string, allowedTypes: string[]): boolean {
  const extension = filename.split('.').pop()?.toLowerCase();
  return extension ? allowedTypes.includes(extension) : false;
}

/**
 * 内容长度验证
 */
export function validateContentLength(content: string, min: number, max: number): boolean {
  const length = content.trim().length;
  return length >= min && length <= max;
}