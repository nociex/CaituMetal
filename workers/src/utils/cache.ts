/**
 * 缓存管理工具
 * 老梁出品，缓存策略精准高效！
 */

import type { Env } from '@/types';

/**
 * 缓存配置
 */
interface CacheConfig {
  ttl?: number; // 过期时间(秒)
  namespace?: string; // 命名空间
  compression?: boolean; // 是否压缩
  tags?: string[]; // 缓存标签，用于批量清理
}

/**
 * 缓存结果
 */
interface CacheResult<T> {
  data: T | null;
  cached: boolean;
  timestamp?: number;
  source: 'cache' | 'origin';
}

/**
 * 缓存键生成器
 */
export class CacheKeyGenerator {
  private static instance: CacheKeyGenerator;
  
  static getInstance(): CacheKeyGenerator {
    if (!CacheKeyGenerator.instance) {
      CacheKeyGenerator.instance = new CacheKeyGenerator();
    }
    return CacheKeyGenerator.instance;
  }

  /**
   * 生成文章列表缓存键
   */
  articleList(params: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
    featured?: boolean;
  }): string {
    const key = `articles:list:${JSON.stringify(params)}`;
    return this.hash(key);
  }

  /**
   * 生成单篇文章缓存键
   */
  article(slug: string): string {
    return `article:${slug}`;
  }

  /**
   * 生成推荐文章缓存键
   */
  featuredArticles(limit: number = 5): string {
    return `articles:featured:${limit}`;
  }

  /**
   * 生成相关文章缓存键
   */
  relatedArticles(slug: string, limit: number = 5): string {
    return `articles:${slug}:related:${limit}`;
  }

  /**
   * 生成分类列表缓存键
   */
  categories(): string {
    return 'categories:list';
  }

  /**
   * 生成统计数据缓存键
   */
  stats(type: string): string {
    return `stats:${type}`;
  }

  /**
   * 生成用户会话缓存键
   */
  session(userId: string): string {
    return `session:${userId}`;
  }

  /**
   * 简单哈希函数，缩短过长的缓存键
   */
  private hash(str: string): string {
    if (str.length <= 50) return str;
    
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // 转换为32位整数
    }
    
    return `${str.substring(0, 30)}_${Math.abs(hash).toString(16)}`;
  }
}

/**
 * 缓存管理器
 */
export class CacheManager {
  private kv: KVNamespace;
  private keyGen: CacheKeyGenerator;
  private defaultTTL: number = 3600; // 1小时
  private namespace: string;

  constructor(kv: KVNamespace, namespace: string = 'cache') {
    this.kv = kv;
    this.keyGen = CacheKeyGenerator.getInstance();
    this.namespace = namespace;
  }

  /**
   * 获取缓存
   */
  async get<T>(key: string, config: CacheConfig = {}): Promise<CacheResult<T>> {
    try {
      const cacheKey = this.buildKey(key, config.namespace);
      const cached = await this.kv.get(cacheKey, 'json');
      
      if (cached) {
        return {
          data: cached as T,
          cached: true,
          timestamp: Date.now(),
          source: 'cache'
        };
      }
      
      return {
        data: null,
        cached: false,
        source: 'origin'
      };
    } catch (error) {
      console.error('Cache get error:', error);
      return {
        data: null,
        cached: false,
        source: 'origin'
      };
    }
  }

  /**
   * 设置缓存
   */
  async set<T>(key: string, data: T, config: CacheConfig = {}): Promise<boolean> {
    try {
      const cacheKey = this.buildKey(key, config.namespace);
      const ttl = config.ttl || this.defaultTTL;
      
      // 如果数据过大且启用了压缩，可以在这里实现压缩逻辑
      let cacheData = data;
      if (config.compression) {
        cacheData = this.compress(data);
      }
      
      await this.kv.put(cacheKey, JSON.stringify(cacheData), {
        expirationTtl: ttl,
        metadata: {
          tags: config.tags || [],
          created: Date.now(),
          compressed: !!config.compression
        }
      });
      
      return true;
    } catch (error) {
      console.error('Cache set error:', error);
      return false;
    }
  }

  /**
   * 删除缓存
   */
  async delete(key: string, namespace?: string): Promise<boolean> {
    try {
      const cacheKey = this.buildKey(key, namespace);
      await this.kv.delete(cacheKey);
      return true;
    } catch (error) {
      console.error('Cache delete error:', error);
      return false;
    }
  }

  /**
   * 获取或设置缓存（常用模式）
   */
  async getOrSet<T>(
    key: string,
    fetcher: () => Promise<T>,
    config: CacheConfig = {}
  ): Promise<CacheResult<T>> {
    // 先尝试从缓存获取
    const cached = await this.get<T>(key, config);
    if (cached.cached && cached.data !== null) {
      return cached;
    }

    // 缓存未命中，获取原始数据
    try {
      const data = await fetcher();
      
      // 设置缓存
      await this.set(key, data, config);
      
      return {
        data,
        cached: false,
        timestamp: Date.now(),
        source: 'origin'
      };
    } catch (error) {
      console.error('Cache fetcher error:', error);
      throw error;
    }
  }

  /**
   * 批量删除缓存（根据标签）
   */
  async deleteByTags(tags: string[]): Promise<number> {
    let deletedCount = 0;
    
    try {
      // KV没有直接的标签查询功能，这里需要遍历所有键
      // 在生产环境中，建议维护一个标签索引
      const list = await this.kv.list({ prefix: this.namespace });
      
      for (const key of list.keys) {
        const metadata = key.metadata as any;
        if (metadata?.tags && this.hasMatchingTags(metadata.tags, tags)) {
          await this.kv.delete(key.name);
          deletedCount++;
        }
      }
    } catch (error) {
      console.error('Cache deleteByTags error:', error);
    }
    
    return deletedCount;
  }

  /**
   * 清空所有缓存
   */
  async flush(): Promise<boolean> {
    try {
      const list = await this.kv.list({ prefix: this.namespace });
      
      const deletePromises = list.keys.map(key => this.kv.delete(key.name));
      await Promise.all(deletePromises);
      
      return true;
    } catch (error) {
      console.error('Cache flush error:', error);
      return false;
    }
  }

  /**
   * 获取缓存统计信息
   */
  async getStats(): Promise<{
    totalKeys: number;
    namespaces: Record<string, number>;
    totalSize?: number;
  }> {
    try {
      const list = await this.kv.list({ prefix: this.namespace });
      const namespaces: Record<string, number> = {};
      
      for (const key of list.keys) {
        const namespace = key.name.split(':')[0];
        namespaces[namespace] = (namespaces[namespace] || 0) + 1;
      }
      
      return {
        totalKeys: list.keys.length,
        namespaces
      };
    } catch (error) {
      console.error('Cache getStats error:', error);
      return {
        totalKeys: 0,
        namespaces: {}
      };
    }
  }

  // ==================== 私有方法 ====================

  /**
   * 构建缓存键
   */
  private buildKey(key: string, namespace?: string): string {
    const ns = namespace || this.namespace;
    return `${ns}:${key}`;
  }

  /**
   * 检查标签匹配
   */
  private hasMatchingTags(keyTags: string[], targetTags: string[]): boolean {
    return targetTags.some(tag => keyTags.includes(tag));
  }

  /**
   * 简单压缩（这里只是示例，实际使用可以用更高效的压缩算法）
   */
  private compress<T>(data: T): T {
    // 实际实现中可以使用gzip或其他压缩算法
    return data;
  }
}

/**
 * 智能缓存装饰器
 */
export function cached(
  keyGenerator: (args: any[]) => string,
  config: CacheConfig = {}
) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;
    
    descriptor.value = async function (...args: any[]) {
      const cache = new CacheManager(this.env?.CACHE_KV || this.kv);
      const key = keyGenerator(args);
      
      return cache.getOrSet(key, () => method.apply(this, args), config);
    };
    
    return descriptor;
  };
}

/**
 * 响应缓存中间件
 */
export function createResponseCache(env: Env, config: CacheConfig = {}) {
  const cache = new CacheManager(env.CACHE_KV);
  
  return async function cacheMiddleware(
    request: Request,
    next: () => Promise<Response>
  ): Promise<Response> {
    // 只缓存GET请求
    if (request.method !== 'GET') {
      return next();
    }
    
    const url = new URL(request.url);
    const cacheKey = `response:${url.pathname}${url.search}`;
    
    // 检查缓存
    const cached = await cache.get<{
      body: string;
      headers: Record<string, string>;
      status: number;
    }>(cacheKey, config);
    
    if (cached.cached && cached.data) {
      return new Response(cached.data.body, {
        status: cached.data.status,
        headers: {
          ...cached.data.headers,
          'X-Cache': 'HIT',
          'X-Cache-Time': cached.timestamp?.toString() || ''
        }
      });
    }
    
    // 执行原始请求
    const response = await next();
    
    // 只缓存成功的响应
    if (response.status === 200) {
      const body = await response.text();
      const headers: Record<string, string> = {};
      
      response.headers.forEach((value, key) => {
        headers[key] = value;
      });
      
      // 异步设置缓存，不阻塞响应
      cache.set(cacheKey, {
        body,
        headers,
        status: response.status
      }, config).catch(error => {
        console.error('Response cache error:', error);
      });
      
      return new Response(body, {
        status: response.status,
        headers: {
          ...headers,
          'X-Cache': 'MISS'
        }
      });
    }
    
    return response;
  };
}

// ==================== 预定义缓存策略 ====================

/**
 * 文章内容缓存策略
 */
export const articleCacheStrategy: CacheConfig = {
  ttl: 1800, // 30分钟
  tags: ['articles', 'content'],
  compression: true
};

/**
 * 文章列表缓存策略
 */
export const articleListCacheStrategy: CacheConfig = {
  ttl: 600, // 10分钟
  tags: ['articles', 'lists']
};

/**
 * 分类缓存策略
 */
export const categoryCacheStrategy: CacheConfig = {
  ttl: 3600, // 1小时
  tags: ['categories', 'metadata']
};

/**
 * 统计数据缓存策略
 */
export const statsCacheStrategy: CacheConfig = {
  ttl: 300, // 5分钟
  tags: ['stats', 'analytics']
};

/**
 * 用户会话缓存策略
 */
export const sessionCacheStrategy: CacheConfig = {
  ttl: 7200, // 2小时
  tags: ['sessions', 'auth']
};

// ==================== 导出实用工具 ====================

/**
 * 创建缓存管理器实例
 */
export function createCacheManager(env: Env, namespace?: string): CacheManager {
  return new CacheManager(env.CACHE_KV, namespace);
}

/**
 * 缓存失效工具
 */
export class CacheInvalidator {
  private cache: CacheManager;
  
  constructor(cache: CacheManager) {
    this.cache = cache;
  }
  
  /**
   * 文章发布时失效相关缓存
   */
  async onArticlePublished(articleSlug: string, categorySlug: string): Promise<void> {
    const keyGen = CacheKeyGenerator.getInstance();
    
    // 失效文章相关的缓存
    await Promise.all([
      this.cache.delete(keyGen.article(articleSlug)),
      this.cache.deleteByTags(['articles', 'lists']),
      this.cache.deleteByTags(['stats'])
    ]);
  }
  
  /**
   * 分类更新时失效相关缓存
   */
  async onCategoryUpdated(): Promise<void> {
    await Promise.all([
      this.cache.deleteByTags(['categories']),
      this.cache.deleteByTags(['articles', 'lists'])
    ]);
  }
  
  /**
   * 用户登出时清理会话缓存
   */
  async onUserLogout(userId: string): Promise<void> {
    const keyGen = CacheKeyGenerator.getInstance();
    await this.cache.delete(keyGen.session(userId));
  }
}