# 🚀 Cloudflare部署执行指南 - 老梁手把手教学

## 📋 前置要求检查清单

- [ ] Node.js 18+ 已安装
- [ ] npm 或 pnpm 已安装  
- [ ] Cloudflare账号已注册（免费）
- [ ] 域名已添加到Cloudflare（caitumetal.com）
- [ ] Git已安装（用于版本控制）

## 🎯 部署架构说明

```
┌─────────────────────────────────────────┐
│         你的电脑（本地开发）              │
│  - 代码编辑                             │
│  - 本地测试                             │
│  - 部署命令                             │
└────────────┬────────────────────────────┘
             │ wrangler deploy
             ↓
┌─────────────────────────────────────────┐
│      Cloudflare全球边缘网络              │
├─────────────────────────────────────────┤
│ Pages (静态网站)    │ Workers (API)     │
│ - HTML/CSS/JS      │ - 文章投稿API     │
│ - 图片资源         │ - 管理员API       │
│ - 自动CDN加速      │ - 认证系统        │
├────────────────────┼────────────────────┤
│                D1数据库                  │
│         文章、分类、管理员数据            │
├─────────────────────────────────────────┤
│              KV存储                      │
│        缓存、速率限制、会话              │
└─────────────────────────────────────────┘
```

## 📝 Step-by-Step 部署步骤

### 第1步：安装Cloudflare CLI工具

```bash
# 全局安装wrangler（Cloudflare的命令行工具）
npm install -g wrangler

# 验证安装
wrangler --version
# 应该显示: ⛅️ wrangler 3.x.x
```

### 第2步：登录Cloudflare账号

```bash
# 登录（会打开浏览器）
wrangler login

# 验证登录状态
wrangler whoami
# 应该显示你的邮箱地址
```

### 第3步：进入Workers目录并安装依赖

```bash
# 进入workers目录
cd /Users/nciexbin/Documents/CaituMetal/workers

# 安装项目依赖
npm install
```

### 第4步：创建D1数据库

```bash
# 创建生产环境数据库
wrangler d1 create caitu-metal-prod

# 输出示例：
# ✅ Successfully created DB 'caitu-metal-prod' in region APAC
# Created your new D1 database.
# 
# [[d1_databases]]
# binding = "DB"
# database_name = "caitu-metal-prod"  
# database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"  ← 记下这个ID！

# 创建开发环境数据库
wrangler d1 create caitu-metal-dev

# 同样记下database_id
```

### 第5步：更新wrangler.toml配置

打开 `/Users/nciexbin/Documents/CaituMetal/workers/wrangler.toml`，更新数据库ID：

```toml
[[env.production.d1_databases]]
binding = "DB"
database_name = "caitu-metal-prod"
database_id = "把上面的生产环境ID粘贴到这里"

[[env.development.d1_databases]]
binding = "DB"
database_name = "caitu-metal-dev"
database_id = "把上面的开发环境ID粘贴到这里"
```

### 第6步：创建KV命名空间

```bash
# 创建缓存KV
wrangler kv:namespace create "CACHE_KV"
# 记下输出的 id

wrangler kv:namespace create "CACHE_KV" --preview
# 记下输出的 preview_id

# 创建速率限制KV
wrangler kv:namespace create "RATE_LIMIT_KV"
# 记下输出的 id

wrangler kv:namespace create "RATE_LIMIT_KV" --preview
# 记下输出的 preview_id
```

更新wrangler.toml中的KV ID：

```toml
[[env.production.kv_namespaces]]
binding = "CACHE_KV"
id = "你的cache-kv-id"
preview_id = "你的cache-kv-preview-id"

[[env.production.kv_namespaces]]
binding = "RATE_LIMIT_KV"
id = "你的rate-limit-kv-id"
preview_id = "你的rate-limit-kv-preview-id"
```

### 第7步：初始化数据库

```bash
# 创建migrations目录
mkdir -p migrations

# 复制schema.sql到migrations
cp schema.sql migrations/0001_initial_schema.sql

# 应用到开发数据库（本地测试）
wrangler d1 execute caitu-metal-dev --local --file=./schema.sql

# 应用到远程开发数据库
wrangler d1 execute caitu-metal-dev --remote --file=./schema.sql

# 应用到生产数据库（谨慎！）
wrangler d1 execute caitu-metal-prod --remote --file=./schema.sql
```

### 第8步：设置环境变量（重要！）

在Cloudflare Dashboard中设置敏感信息：

1. 访问 https://dash.cloudflare.com
2. 选择你的账号
3. 进入 Workers & Pages
4. 找到 `caitu-metal-api`
5. 点击 Settings → Variables

添加以下环境变量：

```
JWT_SECRET = "生成一个32字符的随机字符串"
ADMIN_TOKEN = "设置一个管理员API密钥"
SENDGRID_API_KEY = "如果使用SendGrid"
RESEND_API_KEY = "如果使用Resend"
```

**生成安全的JWT_SECRET：**
```bash
# macOS/Linux
openssl rand -base64 32

# 或使用Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 第9步：创建初始管理员账号

```bash
# 创建初始管理员SQL
cat > init_admin.sql << 'EOF'
-- 创建初始管理员账号
-- 密码是: Admin@2024 (记得登录后修改！)
INSERT INTO admins (
    username, 
    email, 
    password_hash, 
    role, 
    display_name,
    is_active,
    created_at
) VALUES (
    'admin',
    'admin@caitumetal.com',
    '$2b$10$YourHashedPasswordHere', -- 需要用bcrypt生成
    'super_admin',
    '超级管理员',
    TRUE,
    datetime('now')
);

-- 创建初始分类
INSERT INTO categories (name, slug, description, sort_order, is_active)
VALUES 
    ('公司动态', 'company-news', '公司最新动态和公告', 1, TRUE),
    ('行业资讯', 'industry-news', '不锈钢行业相关资讯', 2, TRUE),
    ('技术分享', 'tech-sharing', '技术文章和经验分享', 3, TRUE),
    ('产品新闻', 'product-news', '新产品发布和更新', 4, TRUE);
EOF

# 执行初始化
wrangler d1 execute caitu-metal-prod --remote --file=./init_admin.sql
```

### 第10步：本地测试

```bash
# 启动本地开发服务器
npm run dev

# 访问 http://localhost:8787/api
# 应该看到API信息

# 测试投稿API
curl -X POST http://localhost:8787/api/articles \
  -H "Content-Type: application/json" \
  -d '{
    "title": "测试文章",
    "content": "<p>测试内容</p>",
    "category": "tech-sharing",
    "authorName": "测试作者",
    "authorEmail": "test@example.com"
  }'
```

### 第11步：部署到Cloudflare

```bash
# 部署到开发环境
npm run deploy:dev

# 检查部署状态
wrangler tail --env development

# 一切正常后，部署到生产环境
npm run deploy:prod

# 查看生产环境日志
wrangler tail --env production
```

### 第12步：配置Pages（静态网站）

1. 访问 https://dash.cloudflare.com
2. 选择 Pages
3. 创建项目 → 连接Git
4. 选择你的GitHub仓库
5. 配置构建设置：
   - 构建命令：（留空，我们已经是静态文件）
   - 构建输出目录：`/`
   - 根目录：`/`

### 第13步：设置自定义域名

在Cloudflare Dashboard中：

1. 进入你的Pages项目
2. Custom domains → Set up a custom domain
3. 输入 `caitumetal.com` 和 `www.caitumetal.com`
4. 等待DNS生效（通常几分钟）

## ✅ 验证部署成功

### 检查清单：

```bash
# 1. 检查静态网站
curl https://www.caitumetal.com
# 应该返回HTML内容

# 2. 检查API健康状态
curl https://www.caitumetal.com/api/health
# 应该返回: {"status":"ok","timestamp":"..."}

# 3. 测试文章列表API
curl https://www.caitumetal.com/api/articles
# 应该返回: {"success":true,"data":{"articles":[]}}

# 4. 测试管理员登录页面
# 访问 https://www.caitumetal.com/admin-review.html
# 应该看到登录界面
```

## 🔧 常见问题处理

### 问题1：数据库连接失败
```bash
# 检查数据库是否创建
wrangler d1 list

# 重新执行schema
wrangler d1 execute caitu-metal-prod --remote --file=./schema.sql
```

### 问题2：KV绑定错误
```bash
# 列出所有KV命名空间
wrangler kv:namespace list

# 确保ID正确复制到wrangler.toml
```

### 问题3：部署失败
```bash
# 查看详细错误
wrangler deploy --env production --verbose

# 检查TypeScript编译
npm run type-check
```

### 问题4：API返回401
- 检查JWT_SECRET是否设置
- 确保环境变量已保存
- 重新部署Workers

## 📊 监控和维护

### 查看实时日志
```bash
wrangler tail --env production
```

### 查看数据库内容
```bash
# 查看文章数量
wrangler d1 execute caitu-metal-prod --remote --command="SELECT COUNT(*) FROM articles"

# 查看管理员
wrangler d1 execute caitu-metal-prod --remote --command="SELECT username, email, role FROM admins"
```

### 监控使用量
1. 访问 https://dash.cloudflare.com
2. Analytics → Workers
3. 查看请求数、错误率、响应时间

## 🎉 部署完成！

恭喜！你的网站现在运行在Cloudflare的全球边缘网络上了！

- 🌍 全球200+节点加速
- ⚡ 平均响应时间 <100ms
- 🔒 自动HTTPS和DDoS防护
- 📊 免费的分析和监控
- 💰 慷慨的免费额度

## 📞 需要帮助？

如果遇到问题：
1. 先检查日志：`wrangler tail`
2. 查看Cloudflare文档：https://developers.cloudflare.com
3. 检查环境变量是否正确设置
4. 确保数据库和KV都已创建

---

**老梁提醒**：记得部署后立即修改管理员密码！安全第一！🔐