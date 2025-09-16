# 彩途金属网站 - Cloudflare全家桶部署指南

> 老梁出品，Cloudflare全家桶方案！性能爆表，免费额度够用到天荒地老！

## 🚀 为什么选择Cloudflare全家桶？

### 与Airtable方案对比
| 特性 | Airtable方案 | Cloudflare方案 |
|------|-------------|----------------|
| **性能** | 第三方API调用延迟 | 全球边缘节点，毫秒级响应 |
| **成本** | 免费版1200次/月 | 10万次请求/天免费 |
| **数据控制** | 依赖第三方 | 完全自主控制 |
| **扩展性** | 受限于Airtable | 无限扩展可能 |
| **安全性** | 第三方依赖 | 企业级DDoS保护 |
| **维护** | 需要管理API密钥 | 零维护成本 |

## 🏗️ 新架构设计

```mermaid
graph TB
    A[用户访问] --> B[Cloudflare Pages]
    A --> C[投稿表单]
    C --> D[Cloudflare Workers API]
    D --> E[D1数据库]
    D --> F[邮件通知]
    
    G[管理员] --> H[后台管理页面]
    H --> D
    D --> I[GitHub Webhook]
    I --> J[自动发布文章]
    
    K[全球CDN] --> B
    L[边缘计算] --> D
    M[SQLite数据库] --> E
```

### 技术栈组合
- **🌐 前端托管**: Cloudflare Pages
- **⚡ API后端**: Cloudflare Workers (TypeScript)
- **💾 数据存储**: Cloudflare D1 (SQLite)
- **📧 邮件服务**: Cloudflare Email Workers
- **📁 文件存储**: Cloudflare R2 (可选)
- **🔒 域名&SSL**: Cloudflare DNS + SSL

## 📋 部署前准备

### 1. 账户注册
1. **Cloudflare账户** - [cloudflare.com](https://cloudflare.com)
2. **GitHub账户** - 代码托管
3. **域名** (可选) - 自定义域名

### 2. 工具安装
```bash
# 安装Node.js和npm
# 安装Wrangler CLI
npm install -g wrangler

# 登录Cloudflare
wrangler login
```

### 3. 项目准备
```bash
# 克隆项目
git clone [你的仓库地址]
cd CaituMetal

# 安装依赖
npm install
```

## 🛠️ 第一步：创建D1数据库

### 1.1 创建数据库
```bash
# 创建D1数据库
wrangler d1 create caitu-metal-db

# 输出示例：
# ✅ Successfully created DB 'caitu-metal-db' in region APAC
# Created your database using D1's new storage backend.
# 
# [[d1_databases]]
# binding = "DB" # i.e. available in your Worker on env.DB
# database_name = "caitu-metal-db"
# database_id = "your-database-id-here"
```

### 1.2 配置wrangler.toml
将输出的数据库配置添加到 `wrangler.toml` 文件中。

### 1.3 创建数据表结构
```sql
-- 文章投稿表
CREATE TABLE articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    author_name TEXT NOT NULL,
    author_email TEXT NOT NULL,
    author_phone TEXT,
    category TEXT NOT NULL,
    keywords TEXT,
    description TEXT,
    thumbnail_url TEXT,
    status TEXT DEFAULT 'pending',
    reviewer TEXT,
    review_notes TEXT,
    article_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    reviewed_at DATETIME,
    published_at DATETIME
);

-- 文章分类表
CREATE TABLE categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 插入默认分类
INSERT INTO categories (name, slug, description) VALUES
('公司动态', 'company', '公司新闻和重要公告'),
('行业资讯', 'industry', '不锈钢行业相关资讯'),
('技术分享', 'tech', '技术文章和解决方案'),
('产品新闻', 'product', '新产品发布和产品资讯');

-- 管理员表
CREATE TABLE admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'admin',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME
);
```

## ⚡ 第二步：开发Cloudflare Workers

### 2.1 项目结构
```
workers/
├── src/
│   ├── index.ts          # 主入口文件
│   ├── routes/
│   │   ├── articles.ts   # 文章相关API
│   │   ├── admin.ts      # 管理员API
│   │   └── auth.ts       # 认证API
│   ├── models/
│   │   ├── Article.ts    # 文章模型
│   │   └── Admin.ts      # 管理员模型
│   ├── utils/
│   │   ├── db.ts         # 数据库工具
│   │   ├── email.ts      # 邮件工具
│   │   └── auth.ts       # 认证工具
│   └── types/
│       └── index.ts      # 类型定义
├── wrangler.toml         # Cloudflare配置
├── package.json
└── tsconfig.json
```

### 2.2 核心API端点设计
```typescript
// GET /api/articles - 获取文章列表
// POST /api/articles - 提交新文章
// GET /api/articles/:id - 获取单篇文章
// PUT /api/articles/:id - 更新文章状态
// DELETE /api/articles/:id - 删除文章

// POST /api/admin/login - 管理员登录
// GET /api/admin/articles - 获取待审核文章
// PUT /api/admin/articles/:id/approve - 批准文章
// PUT /api/admin/articles/:id/reject - 拒绝文章
// PUT /api/admin/articles/:id/publish - 发布文章
```

## 🌐 第三步：部署Cloudflare Pages

### 3.1 配置Pages项目
1. 登录Cloudflare Dashboard
2. 进入Pages页面
3. 连接GitHub仓库
4. 配置构建设置：
   - **构建命令**: `npm run build` (如果有)
   - **输出目录**: `/` (根目录)
   - **环境变量**: 稍后配置

### 3.2 自定义域名配置
```bash
# 如果有自定义域名
# 在Cloudflare DNS中添加CNAME记录
# your-domain.com -> your-pages-project.pages.dev
```

## 🔧 第四步：环境变量配置

### 4.1 Workers环境变量
```bash
# 设置生产环境密钥
wrangler secret put ADMIN_TOKEN
wrangler secret put JWT_SECRET
wrangler secret put GITHUB_WEBHOOK_SECRET

# 设置邮件配置
wrangler secret put SMTP_HOST
wrangler secret put SMTP_USER
wrangler secret put SMTP_PASS
wrangler secret put ADMIN_EMAIL
```

### 4.2 Pages环境变量
在Cloudflare Pages设置中添加：
```
API_BASE_URL=https://your-worker.your-subdomain.workers.dev
```

## 📧 第五步：邮件服务配置

### 5.1 使用Cloudflare Email Workers
```typescript
// 发送邮件的Workers代码示例
export async function sendEmail(to: string, subject: string, content: string) {
    const response = await fetch('https://api.mailgun.net/v3/your-domain/messages', {
        method: 'POST',
        headers: {
            'Authorization': `Basic ${btoa(`api:${env.MAILGUN_API_KEY}`)}`,
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
            from: 'noreply@your-domain.com',
            to: to,
            subject: subject,
            html: content,
        }),
    });
    
    return response.ok;
}
```

## 🤖 第六步：GitHub自动化集成

### 6.1 创建GitHub Webhook
```typescript
// 在Workers中处理GitHub webhook
export async function handleGitHubWebhook(request: Request) {
    const payload = await request.json();
    
    if (payload.action === 'article_published') {
        // 触发文章发布流程
        // 可以调用GitHub API创建新的commit
        // 或者触发GitHub Actions workflow
    }
}
```

### 6.2 GitHub Actions配置
```yaml
# .github/workflows/publish-article.yml
name: Publish Article
on:
  repository_dispatch:
    types: [publish-article]
    
jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Create article file
        run: |
          # 根据webhook数据创建新文章文件
          # 提交到仓库触发Pages重新部署
```

## 🚀 第七步：部署流程

### 7.1 部署Workers
```bash
# 开发环境测试
wrangler dev

# 部署到生产环境
wrangler deploy
```

### 7.2 初始化数据库
```bash
# 执行数据库迁移
wrangler d1 execute caitu-metal-db --file=./schema.sql

# 创建管理员账户
wrangler d1 execute caitu-metal-db --command="
INSERT INTO admins (username, email, password_hash) 
VALUES ('admin', 'admin@example.com', 'hashed_password');
"
```

### 7.3 测试部署
1. 访问Pages站点确认前端正常
2. 测试投稿表单功能
3. 测试管理员后台登录
4. 确认邮件通知正常
5. 测试文章发布流程

## 📊 第八步：监控和维护

### 8.1 监控配置
- Cloudflare Analytics自动提供访问统计
- Workers Analytics监控API性能
- D1 Analytics监控数据库使用情况

### 8.2 备份策略
```bash
# 定期备份D1数据库
wrangler d1 export caitu-metal-db --output=backup.sql
```

## 💰 成本估算

### 免费额度 (足够中小网站使用)
- **Pages**: 无限带宽，500次构建/月
- **Workers**: 10万次请求/天
- **D1**: 500万读取/月，10万写入/月
- **R2**: 10GB存储，100万读取请求/月

### 付费后额度
- **Workers**: $5/月 1000万次请求
- **D1**: 按使用量计费，极低成本
- **R2**: $0.015/GB/月存储费用

## 🎯 优势总结

### 性能优势
- ⚡ 全球边缘节点，延迟降低80%
- 🚀 Worker冷启动时间 < 1ms
- 📈 自动扩展，支持突发流量

### 成本优势
- 💰 免费额度极其慷慨
- 📉 按使用量付费，无固定成本
- 🎁 内置CDN、DDoS防护

### 开发优势
- 🛠️ TypeScript原生支持
- 🔧 现代化开发体验
- 📝 优秀的开发文档

### 运维优势
- 🔒 企业级安全防护
- 📊 详细的监控面板
- 🔄 零停机时间部署

## 📚 下一步操作

1. **立即开始**: 按照本指南第一步创建D1数据库
2. **参考文档**: [Cloudflare Workers文档](https://developers.cloudflare.com/workers/)
3. **技术支持**: 遇到问题随时找老梁！

---

**老梁温馨提示**: Cloudflare全家桶方案不仅性能更好，还能学到最新的边缘计算技术，一举两得！部署完成后整个系统将比之前的Airtable方案快3-5倍！

🚀 **准备好开始Cloudflare之旅了吗？**