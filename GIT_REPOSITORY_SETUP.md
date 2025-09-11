# Git私有仓库创建和配置指南

> 老梁手把手教你搞掂GitHub私有仓库！保证你一次成功！

## 概述

呢个指南会教你点样为彩途金属网站项目创建一个私有GitHub仓库，并配置好所有必要嘅设置。私有仓库确保你嘅商业代码安全，同时享受GitHub嘅强大功能。

## 第一步：创建GitHub私有仓库

### 1.1 登录GitHub

1. 打开 [github.com](https://github.com)
2. 登录你嘅GitHub账户
3. 如果冇账户，先注册一个（免费账户可以创建无限私有仓库）

### 1.2 创建新仓库

1. 点击右上角嘅 "+" 号
2. 选择 "New repository"
3. 填写仓库信息：

```
Repository name: caitu-metal-website
Description: 佛山彩途金属有限公司官方网站 - 集成智能投稿管理系统
```

4. **重要：选择 "Private"** 🔒
5. **不要**勾选以下选项（我哋已经有呢D文件）：
   - ❌ Add a README file
   - ❌ Add .gitignore
   - ❌ Choose a license

6. 点击 "Create repository"

### 1.3 获取仓库地址

创建成功后，你会看到仓库地址，类似：
```
https://github.com/your-username/caitu-metal-website.git
```

记住呢个地址，等阵会用到！

## 第二步：本地Git初始化

### 2.1 检查Git状态

```bash
# 检查当前目录是否已经是Git仓库
git status
```

如果提示 "fatal: not a git repository"，继续下一步。  
如果已经是Git仓库，跳到2.3。

### 2.2 初始化Git仓库

```bash
# 初始化Git仓库
git init

# 检查初始化结果
git status
```

### 2.3 配置Git用户信息

```bash
# 配置用户名（替换为你嘅真实姓名）
git config --global user.name "Your Name"

# 配置邮箱（替换为你嘅邮箱）
git config --global user.email "your.email@example.com"

# 检查配置
git config --list | grep user
```

### 2.4 添加文件到暂存区

```bash
# 添加所有文件
git add .

# 检查暂存状态
git status
```

### 2.5 创建初始提交

```bash
# 创建初始提交
git commit -m "初始提交：彩途金属网站 + 投稿管理系统

- 完整的企业网站页面（首页、关于我们、产品中心等）
- 智能投稿表单系统（富文本编辑器、关键词管理）
- 管理员审批后台（权限控制、状态管理）
- Airtable数据库集成（投稿存储、状态跟踪）
- Vercel Serverless API（投稿处理、审批管理）
- GitHub Actions自动化（文章发布、状态更新）
- 完整的部署文档和配置指南

🚀 Generated with Claude Code
Co-Authored-By: Claude <noreply@anthropic.com>"
```

## 第三步：连接远程仓库

### 3.1 添加远程仓库

```bash
# 添加远程仓库（替换为你嘅实际仓库地址）
git remote add origin https://github.com/your-username/caitu-metal-website.git

# 验证远程仓库
git remote -v
```

应该显示类似：
```
origin  https://github.com/your-username/caitu-metal-website.git (fetch)
origin  https://github.com/your-username/caitu-metal-website.git (push)
```

### 3.2 推送代码到远程仓库

```bash
# 设置默认分支名称
git branch -M main

# 首次推送到远程仓库
git push -u origin main
```

如果遇到认证问题，可能需要：
1. 使用Personal Access Token（推荐）
2. 配置SSH密钥

## 第四步：配置Personal Access Token（推荐）

### 4.1 创建Personal Access Token

1. 在GitHub点击右上角头像 → Settings
2. 左侧菜单点击 "Developer settings"
3. 选择 "Personal access tokens" → "Tokens (classic)"
4. 点击 "Generate new token" → "Generate new token (classic)"
5. 填写配置：

```
Note: Caitu Metal Website Repository Access
Expiration: 90 days (或根据需要选择)

Select scopes:
✅ repo (完整仓库访问权限)
  ✅ repo:status
  ✅ repo_deployment
  ✅ public_repo
  ✅ repo:invite
  ✅ security_events
✅ workflow (GitHub Actions权限)
✅ write:packages (如果需要包发布)
```

6. 点击 "Generate token"
7. **立即复制token并保存**（离开页面后无法再查看）

### 4.2 使用Token进行认证

```bash
# 方法一：在推送时输入token作为密码
git push -u origin main
# Username: your-github-username
# Password: ghp_your_personal_access_token

# 方法二：更新远程仓库URL（包含token）
git remote set-url origin https://your-token@github.com/your-username/caitu-metal-website.git
```

## 第五步：配置GitHub仓库设置

### 5.1 设置分支保护

1. 在GitHub仓库页面，点击 "Settings"
2. 左侧菜单选择 "Branches"
3. 点击 "Add rule"
4. 配置保护规则：

```
Branch name pattern: main
✅ Restrict pushes that create files larger than 100MB
✅ Require a pull request before merging
  ✅ Require approvals: 1
✅ Require status checks to pass before merging
✅ Require branches to be up to date before merging
✅ Include administrators
```

### 5.2 配置GitHub Secrets

1. 在仓库页面，点击 "Settings"
2. 左侧菜单选择 "Secrets and variables" → "Actions"
3. 点击 "New repository secret"
4. 添加以下Secrets：

| Secret名称 | 值 | 说明 |
|-----------|-----|------|
| `AIRTABLE_BASE_ID` | appXXXXXXXXXXXXXX | 从Airtable获取 |
| `AIRTABLE_TABLE_ID` | Table%201 | 表格ID或名称 |
| `AIRTABLE_PERSONAL_ACCESS_TOKEN` | patXXXXXXX... | Airtable访问令牌 |
| `ADMIN_TOKEN` | caitu2024admin | 管理员API令牌 |
| `ADMIN_EMAIL` | admin@caitumetal.com | 管理员邮箱 |
| `SMTP_HOST` | smtp.qq.com | 邮件服务器（可选） |
| `SMTP_USER` | your_email@qq.com | 邮件账户（可选） |
| `SMTP_PASS` | your_password | 邮件密码（可选） |

### 5.3 配置环境变量（Variables）

1. 同样在 "Secrets and variables" → "Actions"
2. 点击 "Variables" 标签
3. 点击 "New repository variable"
4. 添加以下Variables：

| Variable名称 | 值 | 说明 |
|-------------|-----|------|
| `CLOUDFLARE_WEBHOOK_URL` | https://... | Cloudflare Pages Webhook（可选） |
| `SITE_URL` | https://www.caitumetal.com | 网站域名 |

## 第六步：验证配置

### 6.1 检查仓库访问

```bash
# 拉取最新代码
git pull origin main

# 查看提交历史
git log --oneline -5
```

### 6.2 测试GitHub Actions

1. 在GitHub仓库页面，点击 "Actions"
2. 应该能看到 "发布文章到网站" 工作流
3. 点击工作流，然后点击 "Run workflow" 测试（先不要运行，等配置完Airtable）

### 6.3 检查仓库权限

1. 确认仓库显示为 🔒 Private
2. 检查Collaborators（如需要）
3. 确认所有Secrets都已正确配置

## 第七步：本地开发配置

### 7.1 创建本地环境变量

```bash
# 复制环境变量模板
cp .env.example .env

# 编辑.env文件，填入真实值
# 注意：.env文件已经在.gitignore中，不会被提交到仓库
```

### 7.2 设置本地Git钩子（可选）

```bash
# 创建pre-commit钩子目录
mkdir -p .git/hooks

# 创建简单的pre-commit检查
cat > .git/hooks/pre-commit << 'EOF'
#!/bin/sh
# 简单的代码检查
echo "🔍 执行提交前检查..."

# 检查是否有大文件
git diff --cached --name-only | xargs ls -la | awk '$5 > 1048576 { print $9 ": " $5/1048576 "MB" }'

# 检查敏感信息
if git diff --cached | grep -E "(password|secret|token|api_key)" | grep -v ".env.example"; then
    echo "❌ 检测到可能的敏感信息，请检查后再提交"
    exit 1
fi

echo "✅ 检查通过"
EOF

# 设置可执行权限
chmod +x .git/hooks/pre-commit
```

## 第八步：团队协作设置（可选）

### 8.1 添加协作者

1. 仓库Settings → Collaborators
2. 点击 "Add people"
3. 输入GitHub用户名或邮箱
4. 选择权限级别：
   - **Write**: 可以推送代码
   - **Admin**: 完全管理权限
   - **Read**: 只读权限

### 8.2 设置团队工作流

```bash
# 为团队成员创建开发分支示例
git checkout -b feature/new-functionality
git push -u origin feature/new-functionality

# 创建Pull Request模板
mkdir -p .github
cat > .github/pull_request_template.md << 'EOF'
## 变更描述
<!-- 简要描述本次变更的内容 -->

## 变更类型
- [ ] 新功能
- [ ] 修复Bug
- [ ] 代码重构
- [ ] 文档更新
- [ ] 其他：

## 测试情况
- [ ] 本地测试通过
- [ ] 功能测试完成
- [ ] 兼容性测试完成

## 检查清单
- [ ] 代码遵循项目规范
- [ ] 已添加必要的测试
- [ ] 文档已更新
- [ ] 无敏感信息泄露

## 相关Issue
<!-- 如果相关，请链接相关的Issue -->
Closes #
EOF
```

## 常见问题解决

### Q1: 推送时提示认证失败

**解决方案**：
```bash
# 使用Personal Access Token
git remote set-url origin https://your-token@github.com/your-username/caitu-metal-website.git

# 或者配置SSH密钥（更安全）
ssh-keygen -t ed25519 -C "your_email@example.com"
# 然后将公钥添加到GitHub
```

### Q2: 文件太大无法推送

**解决方案**：
```bash
# 查找大文件
find . -type f -size +50M

# 使用Git LFS（大文件存储）
git lfs install
git lfs track "*.zip"
git lfs track "*.pdf"
git add .gitattributes
git commit -m "添加Git LFS支持"
```

### Q3: GitHub Actions无法访问Secrets

**检查项目**：
1. Secrets名称是否正确（区分大小写）
2. 仓库是否为私有（私有仓库才能使用Secrets）
3. 工作流文件中变量引用是否正确：`${{ secrets.SECRET_NAME }}`

### Q4: 本地Git配置问题

**解决方案**：
```bash
# 重置Git配置
git config --global --unset user.name
git config --global --unset user.email

# 重新配置
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# 检查配置
git config --list
```

## 安全最佳实践

### 1. 保护敏感信息
- ✅ 使用Secrets存储敏感配置
- ✅ 定期轮换Access Token
- ✅ 不要在代码中硬编码密码
- ✅ 使用.env文件管理本地配置

### 2. 分支管理
- ✅ main分支设置保护规则
- ✅ 使用Pull Request进行代码审查
- ✅ 定期清理无用分支
- ✅ 使用语义化的分支命名

### 3. 访问控制
- ✅ 定期审查协作者权限
- ✅ 使用最小权限原则
- ✅ 启用二因子认证
- ✅ 监控仓库访问日志

## 下一步操作

完成Git仓库配置后：

1. ✅ 配置Airtable数据库（参考AIRTABLE_SETUP_GUIDE.md）
2. ✅ 部署到Vercel平台（参考DEPLOYMENT_COMPLETE_GUIDE.md）
3. ✅ 测试完整投稿流程
4. ✅ 配置自定义域名（可选）

---

**老梁温馨提示**：

- 🔒 私有仓库确保代码安全，但也要注意备份
- 📋 Secrets配置正确是自动化成功的关键
- 🚀 GitHub Actions强大但要合理使用，避免超出配额
- 👥 团队协作时要建立清晰的工作流程

有任何问题随时问老梁！24小时技术支持！