#!/bin/bash

# ============================================
# 环境检查脚本 - 验证部署准备情况
# ============================================

echo "========================================="
echo "     环境检查报告"
echo "========================================="
echo ""

# 检查Node.js
echo "1. Node.js检查："
if command -v node &> /dev/null; then
    echo "   ✅ Node.js已安装: $(node -v)"
else
    echo "   ❌ Node.js未安装"
fi

# 检查npm
echo ""
echo "2. npm检查："
if command -v npm &> /dev/null; then
    echo "   ✅ npm已安装: $(npm -v)"
else
    echo "   ❌ npm未安装"
fi

# 检查Git
echo ""
echo "3. Git检查："
if command -v git &> /dev/null; then
    echo "   ✅ Git已安装: $(git --version)"
else
    echo "   ❌ Git未安装"
fi

# 检查项目结构
echo ""
echo "4. 项目结构检查："
if [ -d "workers" ]; then
    echo "   ✅ workers目录存在"
    
    if [ -f "workers/package.json" ]; then
        echo "   ✅ package.json存在"
    else
        echo "   ❌ package.json不存在"
    fi
    
    if [ -f "workers/wrangler.toml" ]; then
        echo "   ✅ wrangler.toml存在"
    else
        echo "   ❌ wrangler.toml不存在"
    fi
    
    if [ -f "workers/schema.sql" ]; then
        echo "   ✅ schema.sql存在"
    else
        echo "   ❌ schema.sql不存在"
    fi
    
    if [ -d "workers/src" ]; then
        echo "   ✅ src目录存在"
        
        # 统计源文件
        TS_COUNT=$(find workers/src -name "*.ts" | wc -l | tr -d ' ')
        echo "   📊 TypeScript文件数: $TS_COUNT"
    else
        echo "   ❌ src目录不存在"
    fi
else
    echo "   ❌ workers目录不存在"
fi

# 检查前端文件
echo ""
echo "5. 前端文件检查："
HTML_COUNT=$(find . -maxdepth 1 -name "*.html" | wc -l | tr -d ' ')
echo "   📊 HTML文件数: $HTML_COUNT"

if [ -f "submit-article.html" ]; then
    echo "   ✅ submit-article.html存在"
else
    echo "   ❌ submit-article.html不存在"
fi

if [ -f "admin-review.html" ]; then
    echo "   ✅ admin-review.html存在"
else
    echo "   ❌ admin-review.html不存在"
fi

# 检查部署脚本
echo ""
echo "6. 部署脚本检查："
if [ -f "deploy.sh" ] && [ -x "deploy.sh" ]; then
    echo "   ✅ deploy.sh可执行"
else
    echo "   ❌ deploy.sh不可执行"
fi

if [ -f "setup-database.sh" ] && [ -x "setup-database.sh" ]; then
    echo "   ✅ setup-database.sh可执行"
else
    echo "   ❌ setup-database.sh不可执行"
fi

if [ -f "quick-start.sh" ] && [ -x "quick-start.sh" ]; then
    echo "   ✅ quick-start.sh可执行"
else
    echo "   ❌ quick-start.sh不可执行"
fi

# 检查文档
echo ""
echo "7. 文档检查："
if [ -f "DEPLOYMENT_EXECUTION_GUIDE.md" ]; then
    echo "   ✅ 部署执行指南存在"
else
    echo "   ❌ 部署执行指南不存在"
fi

if [ -f "CLOUDFLARE_DEPLOYMENT_GUIDE.md" ]; then
    echo "   ✅ Cloudflare部署指南存在"
else
    echo "   ❌ Cloudflare部署指南不存在"
fi

if [ -f "CLOUDFLARE_ARCHITECTURE.md" ]; then
    echo "   ✅ 架构文档存在"
else
    echo "   ❌ 架构文档不存在"
fi

echo ""
echo "========================================="
echo "     检查完成"
echo "========================================="
echo ""
echo "下一步操作建议："
echo "1. 如果Node.js未安装，请访问 https://nodejs.org 安装"
echo "2. 运行 ./quick-start.sh 开始部署流程"
echo "3. 或者手动按照 DEPLOYMENT_EXECUTION_GUIDE.md 操作"
echo ""