-- 彩途金属网站数据库结构
-- 老梁出品，数据库设计规范且高效！

-- 1. 文章分类表
CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    icon TEXT,                  -- 图标标识符
    color TEXT,                 -- 主题色 (#hex格式)
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. 管理员表
CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    
    -- 权限管理
    role TEXT DEFAULT 'editor',     -- super_admin, admin, editor, viewer
    permissions TEXT,               -- JSON格式权限列表
    is_active BOOLEAN DEFAULT TRUE,
    
    -- 个人信息
    display_name TEXT,
    avatar_url TEXT,
    phone TEXT,
    
    -- 安全信息
    last_login DATETIME,
    last_ip TEXT,
    login_attempts INTEGER DEFAULT 0,
    locked_until DATETIME,
    
    -- 时间戳
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. 文章表 (核心表)
CREATE TABLE IF NOT EXISTS articles (
    -- 基础字段
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    uuid TEXT UNIQUE NOT NULL,  -- 外部UUID，防止ID暴露
    
    -- 文章内容
    title TEXT NOT NULL,
    slug TEXT UNIQUE,           -- URL友好的标题
    content TEXT NOT NULL,
    excerpt TEXT,               -- 摘要 (自动生成或手动编辑)
    thumbnail_url TEXT,
    
    -- 作者信息  
    author_name TEXT NOT NULL,
    author_email TEXT NOT NULL,
    author_phone TEXT,
    author_bio TEXT,            -- 作者简介
    
    -- 分类和标签
    category_id INTEGER NOT NULL,
    tags TEXT,                  -- JSON数组格式存储标签
    keywords TEXT,              -- SEO关键词 (逗号分隔)
    meta_description TEXT,      -- SEO描述
    
    -- 状态管理
    status TEXT DEFAULT 'draft',    -- draft, pending, approved, published, rejected
    priority INTEGER DEFAULT 0,     -- 文章优先级 (0-10)
    featured BOOLEAN DEFAULT FALSE, -- 是否推荐文章
    
    -- 审核信息
    reviewer_id INTEGER,
    review_notes TEXT,
    reviewed_at DATETIME,
    
    -- 发布信息
    published_at DATETIME,
    article_url TEXT,           -- 发布后的完整URL
    view_count INTEGER DEFAULT 0,
    like_count INTEGER DEFAULT 0,
    
    -- 时间戳
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    -- 外键约束
    FOREIGN KEY (category_id) REFERENCES categories (id),
    FOREIGN KEY (reviewer_id) REFERENCES admins (id)
);

-- 4. 操作日志表 (审计追踪)
CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    admin_id INTEGER,
    action TEXT NOT NULL,           -- create, update, delete, approve, reject, publish
    target_type TEXT NOT NULL,      -- article, admin, category, setting
    target_id INTEGER,
    old_values TEXT,                -- JSON格式的旧值
    new_values TEXT,                -- JSON格式的新值
    ip_address TEXT,
    user_agent TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (admin_id) REFERENCES admins (id)
);

-- 5. 系统配置表
CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT NOT NULL UNIQUE,
    value TEXT,
    description TEXT,
    type TEXT DEFAULT 'string',     -- string, number, boolean, json
    category TEXT DEFAULT 'general',
    is_public BOOLEAN DEFAULT FALSE, -- 是否可公开访问
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 6. 错误日志表
CREATE TABLE IF NOT EXISTS error_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    message TEXT NOT NULL,
    stack TEXT,
    context TEXT,               -- JSON格式上下文信息
    ip_address TEXT,
    user_agent TEXT,
    severity TEXT DEFAULT 'error', -- error, warning, critical
    resolved BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 7. API访问统计表 (可选，用于分析)
CREATE TABLE IF NOT EXISTS api_stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    endpoint TEXT NOT NULL,
    method TEXT NOT NULL,
    status_code INTEGER NOT NULL,
    response_time INTEGER,      -- 响应时间(毫秒)
    ip_address TEXT,
    user_agent TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ================================
-- 索引优化 (提升查询性能)
-- ================================

-- 文章表索引
CREATE INDEX IF NOT EXISTS idx_articles_status ON articles(status);
CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category_id);
CREATE INDEX IF NOT EXISTS idx_articles_published ON articles(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_author ON articles(author_email);
CREATE INDEX IF NOT EXISTS idx_articles_featured ON articles(featured, published_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_articles_slug ON articles(slug);
CREATE UNIQUE INDEX IF NOT EXISTS idx_articles_uuid ON articles(uuid);

-- 分类表索引
CREATE UNIQUE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_active ON categories(is_active, sort_order);

-- 管理员表索引
CREATE UNIQUE INDEX IF NOT EXISTS idx_admins_username ON admins(username);
CREATE UNIQUE INDEX IF NOT EXISTS idx_admins_email ON admins(email);
CREATE INDEX IF NOT EXISTS idx_admins_active ON admins(is_active);

-- 操作日志索引
CREATE INDEX IF NOT EXISTS idx_audit_logs_admin ON audit_logs(admin_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_target ON audit_logs(target_type, target_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);

-- 系统配置索引
CREATE UNIQUE INDEX IF NOT EXISTS idx_settings_key ON settings(key);
CREATE INDEX IF NOT EXISTS idx_settings_category ON settings(category);
CREATE INDEX IF NOT EXISTS idx_settings_public ON settings(is_public);

-- 错误日志索引
CREATE INDEX IF NOT EXISTS idx_error_logs_severity ON error_logs(severity);
CREATE INDEX IF NOT EXISTS idx_error_logs_resolved ON error_logs(resolved);
CREATE INDEX IF NOT EXISTS idx_error_logs_created ON error_logs(created_at DESC);

-- API统计索引
CREATE INDEX IF NOT EXISTS idx_api_stats_endpoint ON api_stats(endpoint);
CREATE INDEX IF NOT EXISTS idx_api_stats_created ON api_stats(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_api_stats_status ON api_stats(status_code);

-- ================================
-- 触发器 (自动维护数据一致性)
-- ================================

-- 自动更新 updated_at 字段
CREATE TRIGGER IF NOT EXISTS update_articles_timestamp 
    AFTER UPDATE ON articles
    BEGIN
        UPDATE articles SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

CREATE TRIGGER IF NOT EXISTS update_categories_timestamp 
    AFTER UPDATE ON categories
    BEGIN
        UPDATE categories SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

CREATE TRIGGER IF NOT EXISTS update_admins_timestamp 
    AFTER UPDATE ON admins
    BEGIN
        UPDATE admins SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

CREATE TRIGGER IF NOT EXISTS update_settings_timestamp 
    AFTER UPDATE ON settings
    BEGIN
        UPDATE settings SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

-- 自动生成文章摘要 (如果为空)
CREATE TRIGGER IF NOT EXISTS auto_generate_excerpt
    AFTER INSERT ON articles
    WHEN NEW.excerpt IS NULL OR NEW.excerpt = ''
    BEGIN
        UPDATE articles 
        SET excerpt = CASE 
            WHEN LENGTH(NEW.content) > 200 
            THEN SUBSTR(REPLACE(REPLACE(NEW.content, '<p>', ''), '</p>', ''), 1, 200) || '...'
            ELSE REPLACE(REPLACE(NEW.content, '<p>', ''), '</p>', '')
        END
        WHERE id = NEW.id;
    END;

-- 自动生成文章slug (如果为空)
CREATE TRIGGER IF NOT EXISTS auto_generate_slug
    AFTER INSERT ON articles
    WHEN NEW.slug IS NULL OR NEW.slug = ''
    BEGIN
        UPDATE articles 
        SET slug = LOWER(REPLACE(REPLACE(REPLACE(NEW.title, ' ', '-'), '/', '-'), '?', ''))
        WHERE id = NEW.id;
    END;