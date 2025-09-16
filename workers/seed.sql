-- 彩途金属网站初始数据
-- 老梁出品，默认数据配置！

-- ================================
-- 1. 插入默认分类
-- ================================
INSERT OR IGNORE INTO categories (name, slug, description, icon, color, sort_order, is_active) VALUES
('公司动态', 'company', '公司新闻和重要公告，包括企业发展、荣誉奖项等', '🏢', '#2563eb', 1, TRUE),
('行业资讯', 'industry', '不锈钢行业相关资讯，市场动态和技术趋势', '🏭', '#059669', 2, TRUE), 
('技术分享', 'tech', '技术文章和解决方案，工艺流程和技术创新', '⚡', '#dc2626', 3, TRUE),
('产品新闻', 'product', '新产品发布和产品资讯，产品特性介绍', '📦', '#7c3aed', 4, TRUE);

-- ================================
-- 2. 插入系统配置
-- ================================
INSERT OR IGNORE INTO settings (key, value, description, type, category, is_public) VALUES
-- 网站基础信息
('site_name', '佛山彩途金属有限公司', '网站名称', 'string', 'general', TRUE),
('site_title', '彩途金属 - 专业不锈钢彩色板制造商', '网站标题', 'string', 'seo', TRUE),
('site_description', '专业不锈钢彩色板制造商，提供高品质彩色不锈钢板、压花板、镜面板等产品', '网站描述', 'string', 'seo', TRUE),
('site_keywords', '不锈钢,彩色不锈钢板,压花板,镜面板,佛山不锈钢,彩途金属', '网站关键词', 'string', 'seo', TRUE),
('site_logo', '/assets/images/logo.png', '网站Logo地址', 'string', 'general', TRUE),
('site_favicon', '/assets/images/favicon.png', '网站图标地址', 'string', 'general', TRUE),

-- 联系信息
('company_name', '佛山彩途金属有限公司', '公司全称', 'string', 'contact', TRUE),
('company_address', '广东省佛山市顺德区陈村镇工业大道', '公司地址', 'string', 'contact', TRUE),
('company_phone', '0757-23391234', '公司电话', 'string', 'contact', TRUE),
('company_email', 'info@caitu-metal.com', '公司邮箱', 'string', 'contact', TRUE),
('company_wechat', 'caitu-metal', '企业微信号', 'string', 'contact', TRUE),

-- 管理设置
('admin_email', 'admin@caitu-metal.com', '管理员邮箱', 'string', 'notification', FALSE),
('notification_emails', '["admin@caitu-metal.com","manager@caitu-metal.com"]', '通知邮箱列表', 'json', 'notification', FALSE),
('auto_approve', 'false', '是否自动审核文章', 'boolean', 'workflow', FALSE),
('email_notifications', 'true', '是否启用邮件通知', 'boolean', 'notification', FALSE),
('sms_notifications', 'false', '是否启用短信通知', 'boolean', 'notification', FALSE),

-- 文件上传设置
('max_upload_size', '10485760', '最大上传文件大小(字节) - 10MB', 'number', 'upload', FALSE),
('allowed_file_types', '["jpg","jpeg","png","gif","pdf","doc","docx"]', '允许上传的文件类型', 'json', 'upload', FALSE),
('upload_path', '/uploads/', '文件上传路径', 'string', 'upload', FALSE),

-- 缓存设置
('cache_enabled', 'true', '是否启用缓存', 'boolean', 'performance', FALSE),
('cache_duration', '3600', '缓存持续时间(秒)', 'number', 'performance', FALSE),
('api_rate_limit', '100', 'API请求频率限制(每分钟)', 'number', 'security', FALSE),

-- SEO设置
('robots_txt', 'User-agent: *\nDisallow: /admin/\nDisallow: /api/\nSitemap: https://caitu-metal.com/sitemap.xml', 'robots.txt内容', 'string', 'seo', TRUE),
('google_analytics', '', 'Google Analytics ID', 'string', 'analytics', TRUE),
('baidu_analytics', '', '百度统计ID', 'string', 'analytics', TRUE),

-- 社交媒体
('social_wechat', 'caitu-metal-wechat', '微信公众号', 'string', 'social', TRUE),
('social_weibo', 'https://weibo.com/caitu-metal', '微博地址', 'string', 'social', TRUE),
('social_linkedin', 'https://linkedin.com/company/caitu-metal', 'LinkedIn地址', 'string', 'social', TRUE),

-- API设置
('api_version', 'v1', 'API版本', 'string', 'api', TRUE),
('api_docs_enabled', 'true', '是否启用API文档', 'boolean', 'api', FALSE),
('cors_origins', '["https://caitu-metal.com","https://www.caitu-metal.com"]', '允许的CORS源', 'json', 'security', FALSE),

-- 维护模式
('maintenance_mode', 'false', '维护模式开关', 'boolean', 'system', FALSE),
('maintenance_message', '网站正在维护中，预计30分钟后恢复正常访问', '维护模式提示信息', 'string', 'system', FALSE);

-- ================================
-- 3. 创建默认管理员账户
-- ================================
-- 注意：这里使用的是示例密码hash，实际部署时需要更改
-- 默认账户: admin / admin123 (需要立即修改密码)
INSERT OR IGNORE INTO admins (
    username, 
    email, 
    password_hash, 
    salt, 
    role, 
    display_name, 
    is_active
) VALUES (
    'admin',
    'admin@caitu-metal.com',
    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBOgQDbEVGPGSO', -- hash of 'admin123'
    'random_salt_12345',
    'super_admin',
    '系统管理员',
    TRUE
);

-- ================================
-- 4. 插入示例文章 (可选)
-- ================================
INSERT OR IGNORE INTO articles (
    uuid,
    title,
    slug,
    content,
    excerpt,
    author_name,
    author_email,
    category_id,
    keywords,
    meta_description,
    status,
    featured,
    priority,
    published_at
) VALUES 
(
    '550e8400-e29b-41d4-a716-446655440001',
    '彩途金属荣获"2024年度不锈钢行业创新企业"称号',
    'caitu-metal-innovation-award-2024',
    '<p>2024年9月10日，中国不锈钢产业发展峰会在上海隆重举行。佛山彩途金属有限公司在本次峰会上荣获"2024年度不锈钢行业创新企业"称号，这是对公司在技术创新和产品质量方面的充分认可。</p>

<h3>技术创新驱动发展</h3>
<p>彩途金属始终坚持技术创新驱动发展战略。公司在彩色不锈钢真空镀膜技术方面取得重大突破，开发出具有自主知识产权的无色差批量生产工艺，产品色彩稳定性和耐候性达到国际先进水平。</p>

<h3>市场应用广泛</h3>
<p>公司生产的彩色不锈钢产品广泛应用于高端建筑装饰、电梯装潢、酒店工程等领域，产品远销海内外，赢得客户一致好评。特别是在抗菌不锈钢领域，公司产品的抗菌率达到99.9%，为后疫情时代的健康环境建设做出重要贡献。</p>

<h3>未来发展规划</h3>
<p>获得这一殊荣后，彩途金属将继续加大技术研发投入，计划在2025年推出更多创新产品，包括智能变色不锈钢板、超耐候彩色板等，为客户提供更优质的产品和服务。</p>',
    '在刚刚结束的2024年中国不锈钢产业发展峰会上，佛山彩途金属有限公司凭借在彩色不锈钢技术创新和市场应用方面的突出贡献，荣获"年度创新企业"殊荣。',
    '彩途金属',
    'info@caitu-metal.com',
    (SELECT id FROM categories WHERE slug = 'company'),
    '彩途金属,创新企业,不锈钢行业,技术创新,产业发展',
    '佛山彩途金属有限公司荣获2024年度不锈钢行业创新企业称号，彰显公司在技术创新和产品质量方面的卓越实力。',
    'published',
    TRUE,
    10,
    '2024-09-10 16:00:00'
),
(
    '550e8400-e29b-41d4-a716-446655440002',
    '2024年不锈钢行业发展趋势分析',
    'stainless-steel-industry-trends-2024',
    '<p>随着全球经济复苏和基础设施建设的加速推进，2024年不锈钢行业呈现出新的发展趋势和机遇。</p>

<h3>市场需求持续增长</h3>
<p>据行业数据显示，2024年全球不锈钢需求量预计将增长5.2%，其中彩色不锈钢板材需求增幅更是达到8.5%，主要驱动因素包括建筑装饰行业的快速发展和消费者对高品质材料的追求。</p>

<h3>技术创新成为关键</h3>
<p>环保要求的提升推动了行业技术创新，包括清洁生产工艺、循环利用技术和新材料研发。彩色镀膜技术、抗菌功能化处理等成为行业发展的新方向。</p>

<h3>市场竞争格局变化</h3>
<p>行业集中度进一步提升，具备技术优势和品牌影响力的企业将获得更大市场份额。产品差异化和服务专业化成为企业竞争的核心要素。</p>',
    '2024年不锈钢行业发展趋势分析，市场需求持续增长，技术创新成为关键，竞争格局发生新变化。',
    '行业分析师',
    'analyst@caitu-metal.com',
    (SELECT id FROM categories WHERE slug = 'industry'),
    '不锈钢行业,发展趋势,市场分析,技术创新,竞争格局',
    '深度分析2024年不锈钢行业发展趋势，包括市场需求、技术创新和竞争格局的最新变化。',
    'published',
    TRUE,
    8,
    '2024-09-05 10:30:00'
);

-- ================================
-- 5. 更新统计信息
-- ================================
-- 这些操作会在实际使用中由应用程序自动更新
-- 这里只是为了初始化一些基础数据

UPDATE articles SET view_count = 150, like_count = 12 
WHERE slug = 'caitu-metal-innovation-award-2024';

UPDATE articles SET view_count = 89, like_count = 7 
WHERE slug = 'stainless-steel-industry-trends-2024';

-- ================================
-- 完成初始化
-- ================================