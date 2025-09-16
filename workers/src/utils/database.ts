/**
 * 数据库工具函数
 * 老梁出品，查询安全又高效！
 */

import type { Env, DatabaseResult } from '@/types';

/**
 * 数据库查询构建器
 * 防止SQL注入，支持链式调用
 */
export class QueryBuilder {
  private query: string = '';
  private params: any[] = [];
  private tableName: string = '';

  constructor(table?: string) {
    if (table) {
      this.tableName = table;
    }
  }

  select(fields: string): this {
    this.query += `SELECT ${fields} `;
    return this;
  }

  from(table: string): this {
    this.query += `FROM ${table} `;
    this.tableName = table;
    return this;
  }

  join(joinClause: string): this {
    this.query += `${joinClause} `;
    return this;
  }

  leftJoin(table: string, on: string): this {
    this.query += `LEFT JOIN ${table} ON ${on} `;
    return this;
  }

  where(condition: string, ...params: any[]): this {
    const whereKeyword = this.query.includes('WHERE') ? 'AND' : 'WHERE';
    this.query += `${whereKeyword} ${condition} `;
    this.params.push(...params);
    return this;
  }

  whereIn(field: string, values: any[]): this {
    if (values.length === 0) return this;
    
    const placeholders = values.map(() => '?').join(', ');
    const whereKeyword = this.query.includes('WHERE') ? 'AND' : 'WHERE';
    this.query += `${whereKeyword} ${field} IN (${placeholders}) `;
    this.params.push(...values);
    return this;
  }

  whereLike(field: string, value: string): this {
    const whereKeyword = this.query.includes('WHERE') ? 'AND' : 'WHERE';
    this.query += `${whereKeyword} ${field} LIKE ? `;
    this.params.push(`%${value}%`);
    return this;
  }

  orderBy(field: string, direction: 'ASC' | 'DESC' = 'ASC'): this {
    this.query += `ORDER BY ${field} ${direction} `;
    return this;
  }

  groupBy(field: string): this {
    this.query += `GROUP BY ${field} `;
    return this;
  }

  having(condition: string, ...params: any[]): this {
    this.query += `HAVING ${condition} `;
    this.params.push(...params);
    return this;
  }

  limit(count: number, offset: number = 0): this {
    this.query += `LIMIT ${count} `;
    if (offset > 0) {
      this.query += `OFFSET ${offset} `;
    }
    return this;
  }

  build(): { query: string; params: any[] } {
    return { 
      query: this.query.trim(), 
      params: this.params 
    };
  }

  // 便捷方法
  insert(data: Record<string, any>): { query: string; params: any[] } {
    const fields = Object.keys(data).join(', ');
    const placeholders = Object.keys(data).map(() => '?').join(', ');
    const values = Object.values(data);

    return {
      query: `INSERT INTO ${this.tableName} (${fields}) VALUES (${placeholders})`,
      params: values
    };
  }

  update(data: Record<string, any>): { query: string; params: any[] } {
    const sets = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const values = Object.values(data);

    return {
      query: `UPDATE ${this.tableName} SET ${sets} ${this.query}`,
      params: [...values, ...this.params]
    };
  }

  delete(): { query: string; params: any[] } {
    return {
      query: `DELETE FROM ${this.tableName} ${this.query}`,
      params: this.params
    };
  }
}

/**
 * 数据库管理器
 */
export class DatabaseManager {
  constructor(private db: D1Database) {}

  /**
   * 执行查询
   */
  async query<T = any>(sql: string, params: any[] = []): Promise<DatabaseResult<T>> {
    const startTime = Date.now();
    
    try {
      const result = await this.db.prepare(sql).bind(...params).all();
      const duration = Date.now() - startTime;

      return {
        success: true,
        results: result.results as T[],
        meta: {
          changes: result.meta.changes,
          last_row_id: result.meta.last_row_id,
          duration
        }
      };
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error(`Database error: ${error.message}`);
    }
  }

  /**
   * 执行单行查询
   */
  async queryFirst<T = any>(sql: string, params: any[] = []): Promise<T | null> {
    const result = await this.query<T>(sql, params);
    return result.results?.[0] || null;
  }

  /**
   * 执行插入操作
   */
  async insert(sql: string, params: any[] = []): Promise<number> {
    const startTime = Date.now();
    
    try {
      const result = await this.db.prepare(sql).bind(...params).run();
      
      if (!result.success) {
        throw new Error('Insert operation failed');
      }

      return result.meta.last_row_id;
    } catch (error) {
      console.error('Database insert error:', error);
      throw new Error(`Database insert error: ${error.message}`);
    }
  }

  /**
   * 执行更新操作
   */
  async update(sql: string, params: any[] = []): Promise<number> {
    const startTime = Date.now();
    
    try {
      const result = await this.db.prepare(sql).bind(...params).run();
      
      if (!result.success) {
        throw new Error('Update operation failed');
      }

      return result.meta.changes;
    } catch (error) {
      console.error('Database update error:', error);
      throw new Error(`Database update error: ${error.message}`);
    }
  }

  /**
   * 执行删除操作
   */
  async delete(sql: string, params: any[] = []): Promise<number> {
    const startTime = Date.now();
    
    try {
      const result = await this.db.prepare(sql).bind(...params).run();
      
      if (!result.success) {
        throw new Error('Delete operation failed');
      }

      return result.meta.changes;
    } catch (error) {
      console.error('Database delete error:', error);
      throw new Error(`Database delete error: ${error.message}`);
    }
  }

  /**
   * 获取查询构建器
   */
  table(tableName: string): QueryBuilder {
    return new QueryBuilder(tableName);
  }

  /**
   * 开始事务
   * 注意: D1目前不支持显式事务，这里是占位符
   */
  async transaction<T>(callback: (db: DatabaseManager) => Promise<T>): Promise<T> {
    // D1 目前不支持显式事务，但是单个语句是原子性的
    // 这里直接执行callback，未来可以在D1支持时进行扩展
    return await callback(this);
  }

  /**
   * 批量操作
   */
  async batch(statements: Array<{ sql: string; params?: any[] }>): Promise<any[]> {
    const results = [];
    
    for (const statement of statements) {
      const result = await this.query(statement.sql, statement.params || []);
      results.push(result);
    }
    
    return results;
  }
}

/**
 * 分页查询辅助函数
 */
export interface PaginationOptions {
  page: number;
  limit: number;
}

export interface PaginationResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export async function paginate<T>(
  db: DatabaseManager,
  baseQuery: QueryBuilder,
  countQuery: QueryBuilder,
  options: PaginationOptions
): Promise<PaginationResult<T>> {
  const { page, limit } = options;
  const offset = (page - 1) * limit;

  // 获取总数
  const countResult = await db.queryFirst<{ total: number }>(
    countQuery.build().query,
    countQuery.build().params
  );
  const total = countResult?.total || 0;
  const totalPages = Math.ceil(total / limit);

  // 获取分页数据
  const { query, params } = baseQuery.limit(limit, offset).build();
  const result = await db.query<T>(query, params);

  return {
    data: result.results || [],
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1
    }
  };
}

/**
 * 生成唯一slug
 */
export async function generateUniqueSlug(
  db: DatabaseManager, 
  title: string, 
  table: string = 'articles',
  field: string = 'slug'
): Promise<string> {
  let baseSlug = title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // 移除特殊字符
    .replace(/\s+/g, '-')     // 空格替换为连字符
    .replace(/--+/g, '-')     // 多个连字符合并为一个
    .trim('-');               // 去除首尾连字符

  let slug = baseSlug;
  let counter = 1;

  // 检查slug是否已存在
  while (true) {
    const existing = await db.queryFirst(
      `SELECT id FROM ${table} WHERE ${field} = ?`,
      [slug]
    );

    if (!existing) {
      break;
    }

    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
}

/**
 * 数据验证辅助函数
 */
export function sanitizeInput(input: any): any {
  if (typeof input === 'string') {
    return input.trim();
  }
  if (Array.isArray(input)) {
    return input.map(sanitizeInput);
  }
  if (typeof input === 'object' && input !== null) {
    const sanitized: any = {};
    for (const [key, value] of Object.entries(input)) {
      sanitized[key] = sanitizeInput(value);
    }
    return sanitized;
  }
  return input;
}

/**
 * 检查表是否存在
 */
export async function tableExists(db: DatabaseManager, tableName: string): Promise<boolean> {
  try {
    const result = await db.queryFirst<{ name: string }>(
      "SELECT name FROM sqlite_master WHERE type='table' AND name=?",
      [tableName]
    );
    return !!result;
  } catch (error) {
    return false;
  }
}