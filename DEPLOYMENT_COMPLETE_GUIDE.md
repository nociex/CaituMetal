# 彩途金属网站完整部署指南

> 老梁出品，保证靠谱！按住呢个指南操作，小白都能成功部署！

## 概述

呢个指南会教你点样将彩途金属网站同投稿管理系统完整部署到生产环境。整个系统包括：

- 静态网站托管（Cloudflare Pages / Vercel）
- 投稿表单后端（Vercel Functions）
- 数据存储（Airtable）
- 自动发布（GitHub Actions）
- 邮件通知（可选）

## 部署架构

```
用户投稿 → 表单提交 → Vercel API → Airtable存储 → 邮件通知管理员
                                        ↓
管理员审批 → 后台管理 → 状态更新 → 触发GitHub Actions → 自动发布文章
```

## 第一步：准备工作

### 1.1 账户注册

需要注册以下账户：

1. **GitHub账户** - 代码托管和自动化
2. **Airtable账户** - 数据存储（按照AIRTABLE_SETUP_GUIDE.md配置）
3. **Vercel账户** - Serverless函数部署
4. **Cloudflare账户** - 静态网站托管（可选，也可用Vercel）

### 1.2 本地环境准备

```bash
# 1. 安装Node.js (18+)
# 2. 安装Git
# 3. 克隆项目
git clone https://github.com/your-username/caitu-metal-website.git
cd caitu-metal-website

# 4. 安装依赖
npm install

# 5. 复制环境变量模板
cp .env.example .env
```

## 第二步：配置Airtable

### 2.1 按照教程设置Airtable

详细步骤请参考 `AIRTABLE_SETUP_GUIDE.md`

### 2.2 获取必要信息

完成Airtable配置后，您应该有：
- Base ID: `appXXXXXXXXXXXXXX`
- Personal Access Token: `patXXXXXXXXX...`
- Table ID: `Table 1` 或 `tblXXXXXXXXX`

## 第三步：配置GitHub仓库

### 3.1 创建私有仓库

```bash
# 1. 在GitHub创建新的私有仓库
# 2. 推送代码
git remote add origin https://github.com/your-username/caitu-metal-website.git
git branch -M main
git push -u origin main
```

### 3.2 设置GitHub Secrets

在GitHub仓库设置中添加以下Secrets：

| Secret名称 | 值 | 说明 |
|-----------|-----|------|
| `AIRTABLE_BASE_ID` | appXXXXXXXXXXXXXX | Airtable Base ID |
| `AIRTABLE_TABLE_ID` | Table%201 | Airtable Table ID |
| `AIRTABLE_PERSONAL_ACCESS_TOKEN` | patXXXXXXX... | Airtable访问令牌 |
| `ADMIN_TOKEN` | caitu2024admin | 管理员API令牌 |
| `ADMIN_EMAIL` | admin@caitumetal.com | 管理员邮箱 |

### 3.3 设置Repository Variables（可选）

| Variable名称 | 值 | 说明 |
|-------------|-----|------|
| `CLOUDFLARE_WEBHOOK_URL` | https://... | Cloudflare Pages Webhook |

## 第四步：部署Vercel Functions

### 4.1 连接Vercel

```bash
# 1. 安装Vercel CLI
npm i -g vercel

# 2. 登录Vercel
vercel login

# 3. 连接项目
vercel

# 4. 设置环境变量
vercel env add AIRTABLE_BASE_ID
vercel env add AIRTABLE_TABLE_ID  
vercel env add AIRTABLE_PERSONAL_ACCESS_TOKEN
vercel env add ADMIN_TOKEN
vercel env add ADMIN_EMAIL
```

### 4.2 部署到生产环境

```bash
# 部署到生产环境
vercel --prod
```

部署成功后，您会得到：
- API端点：`https://your-project.vercel.app/api/submit-article`
- 管理端点：`https://your-project.vercel.app/api/admin-articles`

### 4.3 更新前端API地址

编辑 `submit-article.html`，将模拟API调用替换为真实API：

```javascript
// 替换模拟函数
async function simulateSubmission(data) {
    const response = await fetch('/api/submit-article', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || '提交失败');
    }
    
    return await response.json();
}
```

编辑 `admin-review.html`，连接真实API：

```javascript
// 替换模拟函数
async function fetchArticlesFromAirtable() {
    const response = await fetch('/api/admin-articles', {
        headers: {
            'Authorization': 'Bearer caitu2024admin'
        }
    });
    
    if (!response.ok) {
        throw new Error('获取文章失败');
    }
    
    const result = await response.json();
    return result.data;
}
```

## 第五步：部署静态网站

### 选项A：使用Cloudflare Pages

1. 登录Cloudflare控制台
2. 进入Pages
3. 连接GitHub仓库
4. 设置构建配置：
   - 构建命令：`echo "Static site"`
   - 构建输出目录：`./`
   - Root目录：`/`

### 选项B：使用Vercel静态托管

Vercel同时托管静态文件和API，无需额外配置。

### 选项C：使用GitHub Pages（免费但功能有限）

```bash
# 启用GitHub Pages
# 在仓库设置中启用Pages，选择main分支
```

## 第六步：配置域名（可选）

### 6.1 Cloudflare域名配置

1. 添加自定义域名
2. 配置DNS记录
3. 启用SSL证书

### 6.2 Vercel域名配置

```bash
# 添加自定义域名
vercel domains add www.caitumetal.com
```

## 第七步：测试完整流程

### 7.1 测试投稿提交

1. 访问 `https://your-domain.com/submit-article.html`
2. 填写测试投稿
3. 确认提交成功
4. 检查Airtable是否有新记录
5. 检查管理员是否收到邮件通知

### 7.2 测试审批流程

1. 访问 `https://your-domain.com/admin-review.html`
2. 输入管理员密码
3. 查看投稿列表
4. 批准测试投稿
5. 确认状态更新成功

### 7.3 测试自动发布

1. 在GitHub Actions中手动触发工作流
2. 确认文章生成成功
3. 检查网站新闻列表是否更新
4. 确认Airtable状态更新为"已发布"

## 第八步：生产环境配置

### 8.1 安全设置

```bash
# 1. 更改默认管理员密码
# 在环境变量中设置复杂密码
ADMIN_TOKEN=your-secure-token-here

# 2. 限制API访问
# 在vercel.json中添加IP白名单（可选）

# 3. 启用HTTPS
# Vercel和Cloudflare自动提供SSL
```

### 8.2 备份策略

```bash
# 1. 定期备份Airtable数据
# 设置自动导出CSV

# 2. 代码版本控制
# 确保所有更改都推送到GitHub

# 3. 环境变量备份
# 安全存储所有配置信息
```

### 8.3 监控和日志

```bash
# 1. 设置Vercel函数日志监控
# 在Vercel控制台查看函数执行日志

# 2. GitHub Actions监控
# 监控工作流执行状态

# 3. Airtable使用监控
# 监控API调用次数和存储使用
```

## 常见问题排查

### Q1: API调用失败

**症状**: 投稿提交时显示"服务器错误"

**排查步骤**:
1. 检查Vercel函数日志
2. 验证环境变量是否正确设置
3. 测试Airtable API连接
4. 检查CORS配置

**解决方案**:
```bash
# 检查环境变量
vercel env ls

# 重新部署
vercel --prod
```

### Q2: GitHub Actions执行失败

**症状**: 文章发布工作流失败

**排查步骤**:
1. 查看Actions执行日志
2. 验证Secrets配置
3. 检查Airtable记录状态
4. 确认工作流权限

**解决方案**:
```yaml
# 在.github/workflows/publish-article.yml中添加权限
permissions:
  contents: write
  actions: read
```

### Q3: 邮件通知不工作

**症状**: 管理员收不到通知邮件

**排查步骤**:
1. 检查SMTP配置
2. 验证邮箱地址
3. 查看邮件服务商日志
4. 测试邮件服务连接

**解决方案**:
```javascript
// 集成第三方邮件服务
// 如SendGrid、Mailgun等
```

### Q4: 文章显示格式问题

**症状**: 发布的文章样式不正确

**排查步骤**:
1. 检查CSS文件路径
2. 验证HTML模板
3. 测试响应式布局
4. 检查图片链接

**解决方案**:
```css
/* 确保CSS路径正确 */
<link rel="stylesheet" href="/assets/css/style.css">
```

## 性能优化建议

### 9.1 静态资源优化

```bash
# 1. 图片压缩
# 使用工具压缩assets/images下的图片

# 2. CSS/JS压缩
# 生产环境使用压缩版本

# 3. CDN加速
# Cloudflare自动提供CDN
```

### 9.2 API性能优化

```javascript
// 1. 实现缓存
const cache = new Map();

// 2. 请求防抖
const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

// 3. 分页加载
const pageSize = 10;
```

### 9.3 数据库优化

```javascript
// 1. 使用索引字段查询
filterByFormula: "AND({审批状态}='已发布', {文章分类}='技术分享')"

// 2. 限制返回字段
fields: ['文章标题', '作者姓名', '投稿时间']

// 3. 合理使用缓存
```

## 维护和更新

### 10.1 定期维护

- 每月检查Airtable存储使用情况
- 每季度更新依赖包版本
- 每半年审查安全配置
- 年度性能评估和优化

### 10.2 功能扩展

```javascript
// 可扩展功能：
// 1. 多媒体文件上传
// 2. 评论系统
// 3. 文章搜索功能
// 4. 订阅通知
// 5. 移动端APP
```

### 10.3 数据迁移

```javascript
// 如需迁移到其他平台：
// 1. 导出Airtable数据
// 2. 转换数据格式
// 3. 更新API接口
// 4. 测试完整流程
```

---

## 总结

按照呢个指南操作，你就可以：

✅ 搭建完整的投稿管理系统  
✅ 实现自动化内容发布流程  
✅ 提供用户友好的投稿界面  
✅ 建立高效的审批工作流  
✅ 确保系统安全和性能  

**老梁温馨提示**：

- 首次部署建议在测试环境完整验证
- 生产环境上线前务必备份现有数据
- 定期监控系统运行状态
- 保持代码和依赖的及时更新

有任何问题随时联系老梁！技术支持24小时在线！🚀