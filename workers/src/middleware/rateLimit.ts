/**
 * 速率限制中间件
 * 老梁出品，防刷防攻击！
 */

import { errorResponse } from '@/utils/cors';
import type { Env, RequestWithUser, Middleware, RateLimitInfo } from '@/types';

/**
 * 速率限制配置
 */
interface RateLimitConfig {
  windowMs: number; // 时间窗口(毫秒)
  maxRequests: number; // 最大请求数
  keyGenerator?: (request: Request) => string; // 键生成器
  skipSuccessful?: boolean; // 是否跳过成功的请求
  message?: string; // 自定义错误信息
}

/**
 * 基础速率限制中间件
 */
export const createRateLimit = (config: RateLimitConfig): Middleware => {
  return async (request, env, ctx) => {
    const {
      windowMs = 60000, // 默认1分钟
      maxRequests = 100,
      keyGenerator = defaultKeyGenerator,
      message = '请求过于频繁，请稍后再试'
    } = config;

    const key = keyGenerator(request);
    const windowKey = `rateLimit:${key}:${Math.floor(Date.now() / windowMs)}`;

    try {
      // 获取当前计数
      const currentCount = await env.RATE_LIMIT_KV.get(windowKey);
      const count = currentCount ? parseInt(currentCount) : 0;

      if (count >= maxRequests) {
        return errorResponse(message, 429, 'RATE_LIMIT_EXCEEDED', {
          limit: maxRequests,
          windowMs,
          retryAfter: Math.ceil(windowMs / 1000)
        });
      }

      // 增加计数
      await env.RATE_LIMIT_KV.put(
        windowKey, 
        (count + 1).toString(),
        { expirationTtl: Math.ceil(windowMs / 1000) }
      );

      // 添加速率限制信息到响应头
      request.rateLimitInfo = {
        count: count + 1,
        resetTime: Math.ceil(Date.now() / windowMs) * windowMs + windowMs,
        remaining: Math.max(0, maxRequests - count - 1)
      };

    } catch (error) {
      console.error('Rate limit error:', error);
      // 速率限制失败时不阻断请求，但记录错误
    }

    return null;
  };
};

/**
 * 默认键生成器 - 基于IP地址
 */
function defaultKeyGenerator(request: Request): string {
  return request.headers.get('CF-Connecting-IP') || 
         request.headers.get('X-Forwarded-For') || 
         'unknown';
}

/**
 * 基于用户的键生成器
 */
export function userBasedKeyGenerator(request: RequestWithUser): string {
  if (request.user) {
    return `user:${request.user.sub}`;
  }
  return defaultKeyGenerator(request);
}

/**
 * 基于端点的键生成器
 */
export function endpointBasedKeyGenerator(request: Request): string {
  const url = new URL(request.url);
  const ip = defaultKeyGenerator(request);
  return `${ip}:${url.pathname}`;
}

/**
 * 预定义的速率限制中间件
 */

// 严格限制 - 用于敏感操作
export const strictRateLimit = createRateLimit({
  windowMs: 60000, // 1分钟
  maxRequests: 5,
  message: '操作过于频繁，请稍后再试'
});

// 普通限制 - 用于一般API
export const normalRateLimit = createRateLimit({
  windowMs: 60000, // 1分钟
  maxRequests: 100,
  message: '请求过于频繁，请稍后再试'
});

// 宽松限制 - 用于读取操作
export const lenientRateLimit = createRateLimit({
  windowMs: 60000, // 1分钟
  maxRequests: 500,
  message: '请求过于频繁，请稍后再试'
});

// 登录速率限制 - 防暴力破解
export const loginRateLimit = createRateLimit({
  windowMs: 300000, // 5分钟
  maxRequests: 5,
  keyGenerator: (request) => {
    // 基于IP和用户名的组合限制
    const ip = defaultKeyGenerator(request);
    return `login:${ip}`;
  },
  message: '登录尝试过于频繁，请5分钟后再试'
});

// 文章提交速率限制
export const articleSubmissionRateLimit = createRateLimit({
  windowMs: 3600000, // 1小时
  maxRequests: 3,
  keyGenerator: endpointBasedKeyGenerator,
  message: '文章提交过于频繁，请1小时后再试'
});

// 密码重置速率限制
export const passwordResetRateLimit = createRateLimit({
  windowMs: 3600000, // 1小时
  maxRequests: 3,
  keyGenerator: (request) => {
    const ip = defaultKeyGenerator(request);
    return `password-reset:${ip}`;
  },
  message: '密码重置请求过于频繁，请1小时后再试'
});

/**
 * 动态速率限制 - 根据用户类型调整限制
 */
export const dynamicRateLimit = (
  configs: { [role: string]: RateLimitConfig },
  defaultConfig: RateLimitConfig
): Middleware => {
  return async (request, env, ctx) => {
    const userRole = request.user?.role || 'anonymous';
    const config = configs[userRole] || defaultConfig;
    
    const rateLimitMiddleware = createRateLimit(config);
    return await rateLimitMiddleware(request, env, ctx);
  };
};

/**
 * 高级速率限制 - 支持多层限制
 */
export const advancedRateLimit = (limits: Array<{
  windowMs: number;
  maxRequests: number;
  name: string;
}>): Middleware => {
  return async (request, env, ctx) => {
    const ip = defaultKeyGenerator(request);
    
    for (const limit of limits) {
      const windowKey = `rateLimit:${limit.name}:${ip}:${Math.floor(Date.now() / limit.windowMs)}`;
      
      const currentCount = await env.RATE_LIMIT_KV.get(windowKey);
      const count = currentCount ? parseInt(currentCount) : 0;
      
      if (count >= limit.maxRequests) {
        return errorResponse(
          `请求频率超过限制(${limit.name})`,
          429,
          'RATE_LIMIT_EXCEEDED',
          {
            limit: limit.maxRequests,
            window: limit.windowMs,
            limitName: limit.name
          }
        );
      }
      
      await env.RATE_LIMIT_KV.put(
        windowKey,
        (count + 1).toString(),
        { expirationTtl: Math.ceil(limit.windowMs / 1000) }
      );
    }
    
    return null;
  };
};

/**
 * 地理位置限制 (基于Cloudflare的地理信息)
 */
export const geoRateLimit = (countryLimits: { [country: string]: RateLimitConfig }): Middleware => {
  return async (request, env, ctx) => {
    const country = request.headers.get('CF-IPCountry') || 'unknown';
    const config = countryLimits[country];
    
    if (config) {
      const rateLimitMiddleware = createRateLimit({
        ...config,
        keyGenerator: (req) => `geo:${country}:${defaultKeyGenerator(req)}`
      });
      
      return await rateLimitMiddleware(request, env, ctx);
    }
    
    return null;
  };
};

/**
 * 滑动窗口速率限制
 */
export const slidingWindowRateLimit = (config: RateLimitConfig): Middleware => {
  return async (request, env, ctx) => {
    const {
      windowMs = 60000,
      maxRequests = 100,
      keyGenerator = defaultKeyGenerator,
      message = '请求过于频繁，请稍后再试'
    } = config;

    const key = keyGenerator(request);
    const now = Date.now();
    const windowStart = now - windowMs;
    
    // 滑动窗口的键包含时间戳
    const currentKey = `sliding:${key}:${now}`;
    
    try {
      // 清理过期的键
      const timestamps = [];
      for (let i = 0; i < maxRequests; i++) {
        const timestampKey = `sliding:${key}:timestamp:${i}`;
        const timestamp = await env.RATE_LIMIT_KV.get(timestampKey);
        
        if (timestamp && parseInt(timestamp) > windowStart) {
          timestamps.push(parseInt(timestamp));
        } else if (timestamp) {
          // 删除过期的时间戳
          await env.RATE_LIMIT_KV.delete(timestampKey);
        }
      }
      
      if (timestamps.length >= maxRequests) {
        return errorResponse(message, 429, 'RATE_LIMIT_EXCEEDED', {
          limit: maxRequests,
          windowMs,
          current: timestamps.length
        });
      }
      
      // 添加新的时间戳
      const slotIndex = timestamps.length;
      await env.RATE_LIMIT_KV.put(
        `sliding:${key}:timestamp:${slotIndex}`,
        now.toString(),
        { expirationTtl: Math.ceil(windowMs / 1000) }
      );
      
    } catch (error) {
      console.error('Sliding window rate limit error:', error);
    }
    
    return null;
  };
};

/**
 * 智能速率限制 - 基于请求模式调整
 */
export const intelligentRateLimit: Middleware = async (request, env, ctx) => {
  const ip = defaultKeyGenerator(request);
  const url = new URL(request.url);
  const endpoint = url.pathname;
  
  // 分析最近的请求模式
  const patternKey = `pattern:${ip}:${endpoint}`;
  const recentRequests = await env.RATE_LIMIT_KV.get(patternKey);
  
  let limit = 100; // 默认限制
  
  if (recentRequests) {
    const requests = JSON.parse(recentRequests);
    const avgInterval = calculateAverageInterval(requests);
    
    // 如果平均间隔太短，加强限制
    if (avgInterval < 1000) { // 少于1秒
      limit = 20;
    } else if (avgInterval < 5000) { // 少于5秒
      limit = 50;
    }
  }
  
  // 更新请求模式
  const now = Date.now();
  const newPattern = recentRequests ? 
    [...JSON.parse(recentRequests).slice(-10), now] : 
    [now];
  
  await env.RATE_LIMIT_KV.put(
    patternKey,
    JSON.stringify(newPattern),
    { expirationTtl: 300 } // 5分钟
  );
  
  // 应用动态限制
  const dynamicLimit = createRateLimit({
    windowMs: 60000,
    maxRequests: limit,
    message: '检测到异常请求模式，已临时限制访问'
  });
  
  return await dynamicLimit(request, env, ctx);
};

/**
 * 计算平均间隔
 */
function calculateAverageInterval(timestamps: number[]): number {
  if (timestamps.length < 2) return Infinity;
  
  let totalInterval = 0;
  for (let i = 1; i < timestamps.length; i++) {
    totalInterval += timestamps[i] - timestamps[i - 1];
  }
  
  return totalInterval / (timestamps.length - 1);
}

/**
 * 添加速率限制响应头
 */
export function addRateLimitHeaders(response: Response, rateLimitInfo?: RateLimitInfo): Response {
  if (!rateLimitInfo) return response;
  
  const newResponse = new Response(response.body, response);
  
  newResponse.headers.set('X-RateLimit-Limit', rateLimitInfo.count.toString());
  newResponse.headers.set('X-RateLimit-Remaining', rateLimitInfo.remaining.toString());
  newResponse.headers.set('X-RateLimit-Reset', rateLimitInfo.resetTime.toString());
  
  return newResponse;
}