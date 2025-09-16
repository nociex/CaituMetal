/**
 * CORS 处理工具
 * 老梁出品，跨域问题一网打尽！
 */

import type { Env } from '@/types';

// CORS 响应头
export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  'Access-Control-Allow-Credentials': 'true',
  'Access-Control-Max-Age': '86400', // 24小时
  
  // 安全头
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:;",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

/**
 * 处理 CORS 预检请求
 */
export function handleCORS(request: Request): Response {
  return new Response(null, {
    status: 204,
    headers: corsHeaders
  });
}

/**
 * 添加 CORS 头到响应
 */
export function addCORSHeaders(response: Response): Response {
  const newResponse = new Response(response.body, response);
  
  Object.entries(corsHeaders).forEach(([key, value]) => {
    newResponse.headers.set(key, value);
  });
  
  return newResponse;
}

/**
 * 创建 JSON 响应并添加 CORS 头
 */
export function jsonResponse(
  data: any,
  status: number = 200,
  additionalHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json; charset=utf-8',
      ...additionalHeaders
    }
  });
}

/**
 * 创建错误响应
 */
export function errorResponse(
  message: string,
  status: number = 500,
  code?: string,
  details?: any
): Response {
  return jsonResponse({
    success: false,
    error: message,
    code,
    details,
    timestamp: new Date().toISOString()
  }, status);
}

/**
 * 创建成功响应
 */
export function successResponse<T>(
  data?: T,
  message?: string,
  status: number = 200
): Response {
  return jsonResponse({
    success: true,
    data,
    message,
    timestamp: new Date().toISOString()
  }, status);
}

/**
 * 动态 CORS 配置
 * 根据环境变量动态设置允许的源
 */
export function getDynamicCORSHeaders(env: Env, origin?: string): Record<string, string> {
  const allowedOrigins = [
    env.FRONTEND_URL,
    'https://caitu-metal.com',
    'https://www.caitu-metal.com',
    'http://localhost:3000',
    'http://127.0.0.1:3000'
  ];
  
  // 如果有配置额外的允许源
  try {
    const corsConfig = env.CORS_ORIGINS ? JSON.parse(env.CORS_ORIGINS) : [];
    allowedOrigins.push(...corsConfig);
  } catch (e) {
    console.warn('Invalid CORS_ORIGINS configuration');
  }
  
  const allowOrigin = origin && allowedOrigins.includes(origin) ? origin : '*';
  
  return {
    ...corsHeaders,
    'Access-Control-Allow-Origin': allowOrigin,
  };
}

/**
 * 验证请求来源
 */
export function validateOrigin(request: Request, env: Env): boolean {
  const origin = request.headers.get('Origin');
  if (!origin) return true; // 允许没有 Origin 的请求（如服务器端请求）
  
  const allowedOrigins = [
    env.FRONTEND_URL,
    'https://caitu-metal.com',
    'https://www.caitu-metal.com'
  ];
  
  // 开发环境允许本地源
  if (env.ENVIRONMENT === 'development') {
    allowedOrigins.push('http://localhost:3000', 'http://127.0.0.1:3000');
  }
  
  return allowedOrigins.includes(origin);
}