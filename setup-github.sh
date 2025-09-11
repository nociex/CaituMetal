#!/bin/bash

# 彩途金属网站 - GitHub私有仓库快速设置脚本
# 老梁出品，绝对靠谱！

echo "🚀 彩途金属网站 - GitHub私有仓库快速设置"
echo "================================================"
echo ""

# 检查Git是否已初始化
if [ ! -d ".git" ]; then
    echo "❌ Git仓库尚未初始化！请先运行以下命令："
    echo "   git init"
    echo "   git add ."
    echo "   git commit -m \"初始提交\""
    exit 1
fi

echo "✅ Git仓库已初始化"
echo ""

# 提示用户输入GitHub仓库信息
echo "📝 请输入GitHub仓库信息："
echo ""

read -p "GitHub用户名: " github_username
read -p "仓库名称 (建议: caitu-metal-website): " repo_name

# 默认仓库名
if [ -z "$repo_name" ]; then
    repo_name="caitu-metal-website"
fi

# 构建仓库URL
repo_url="https://github.com/${github_username}/${repo_name}.git"

echo ""
echo "🔗 仓库地址: $repo_url"
echo ""

# 确认信息
read -p "信息正确吗？(y/n): " confirm
if [ "$confirm" != "y" ] && [ "$confirm" != "Y" ]; then
    echo "❌ 操作已取消"
    exit 1
fi

echo ""
echo "⚙️ 正在配置远程仓库..."

# 检查是否已有origin远程仓库
if git remote | grep -q "^origin$"; then
    echo "🔄 更新现有的origin远程仓库..."
    git remote set-url origin "$repo_url"
else
    echo "➕ 添加origin远程仓库..."
    git remote add origin "$repo_url"
fi

# 设置主分支名称
echo "🌿 设置主分支为main..."
git branch -M main

echo ""
echo "📤 准备推送代码到GitHub..."
echo "   如果需要认证，请使用Personal Access Token作为密码"
echo ""

# 推送代码
if git push -u origin main; then
    echo ""
    echo "🎉 成功！代码已推送到GitHub私有仓库！"
    echo ""
    echo "📋 下一步操作："
    echo "1. 访问 https://github.com/${github_username}/${repo_name}"
    echo "2. 确认仓库显示为 🔒 Private"
    echo "3. 在仓库设置中配置Secrets (详见GIT_REPOSITORY_SETUP.md)"
    echo "4. 配置Airtable数据库 (详见AIRTABLE_SETUP_GUIDE.md)"
    echo "5. 部署到Vercel (详见DEPLOYMENT_COMPLETE_GUIDE.md)"
    echo ""
    echo "🔐 需要配置的GitHub Secrets："
    echo "   - AIRTABLE_BASE_ID"
    echo "   - AIRTABLE_TABLE_ID"
    echo "   - AIRTABLE_PERSONAL_ACCESS_TOKEN"
    echo "   - ADMIN_TOKEN"
    echo "   - ADMIN_EMAIL"
    echo ""
    echo "📚 详细文档："
    echo "   - GIT_REPOSITORY_SETUP.md (Git仓库配置指南)"
    echo "   - AIRTABLE_SETUP_GUIDE.md (Airtable配置教程)"
    echo "   - DEPLOYMENT_COMPLETE_GUIDE.md (完整部署指南)"
    echo ""
else
    echo ""
    echo "❌ 推送失败！可能的原因："
    echo "1. GitHub仓库不存在 - 请先在GitHub创建私有仓库"
    echo "2. 认证失败 - 请使用Personal Access Token"
    echo "3. 网络问题 - 请检查网络连接"
    echo ""
    echo "💡 解决方案："
    echo "1. 在GitHub创建名为 '$repo_name' 的私有仓库"
    echo "2. 获取Personal Access Token (Settings → Developer settings → Personal access tokens)"
    echo "3. 重新运行此脚本或手动执行："
    echo "   git push -u origin main"
    echo ""
    echo "📖 详细说明请参考: GIT_REPOSITORY_SETUP.md"
fi

echo ""
echo "老梁出品，绝对靠谱！有问题随时联系！"