#!/bin/bash

# 彩途金属网站 - 配置检查脚本
# 老梁出品，确保配置万无一失！

echo "🔍 彩途金属网站 - 系统配置检查"
echo "=================================="
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 检查函数
check_ok() {
    echo -e "${GREEN}✅ $1${NC}"
}

check_warn() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

check_error() {
    echo -e "${RED}❌ $1${NC}"
}

check_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# 计数器
ok_count=0
warn_count=0
error_count=0

# 1. 检查Git配置
echo "🔧 检查Git配置..."
if [ -d ".git" ]; then
    check_ok "Git仓库已初始化"
    ((ok_count++))
    
    # 检查远程仓库
    if git remote | grep -q "^origin$"; then
        remote_url=$(git remote get-url origin)
        check_ok "远程仓库已配置: $remote_url"
        ((ok_count++))
    else
        check_warn "远程仓库未配置"
        ((warn_count++))
    fi
    
    # 检查分支
    current_branch=$(git branch --show-current)
    if [ "$current_branch" = "main" ]; then
        check_ok "当前分支: main"
        ((ok_count++))
    else
        check_warn "当前分支: $current_branch (建议使用main)"
        ((warn_count++))
    fi
    
    # 检查提交历史
    commit_count=$(git rev-list --count HEAD 2>/dev/null || echo "0")
    if [ "$commit_count" -gt 0 ]; then
        check_ok "已有 $commit_count 个提交"
        ((ok_count++))
    else
        check_warn "尚无提交记录"
        ((warn_count++))
    fi
else
    check_error "Git仓库未初始化"
    ((error_count++))
fi

echo ""

# 2. 检查核心文件
echo "📁 检查核心文件..."
core_files=(
    "index.html"
    "about.html"
    "products.html"
    "factory.html"
    "contact.html"
    "news.html"
    "submit-article.html"
    "admin-review.html"
    "package.json"
    "vercel.json"
    ".env.example"
    ".gitignore"
)

for file in "${core_files[@]}"; do
    if [ -f "$file" ]; then
        check_ok "$file"
        ((ok_count++))
    else
        check_error "缺失文件: $file"
        ((error_count++))
    fi
done

echo ""

# 3. 检查API文件
echo "⚡ 检查API文件..."
api_files=(
    "api/submit-article.js"
    "api/admin-articles.js"
)

for file in "${api_files[@]}"; do
    if [ -f "$file" ]; then
        check_ok "$file"
        ((ok_count++))
    else
        check_error "缺失API文件: $file"
        ((error_count++))
    fi
done

echo ""

# 4. 检查GitHub Actions
echo "🤖 检查GitHub Actions..."
if [ -f ".github/workflows/publish-article.yml" ]; then
    check_ok "GitHub Actions工作流已配置"
    ((ok_count++))
else
    check_error "缺失GitHub Actions工作流文件"
    ((error_count++))
fi

echo ""

# 5. 检查资源文件
echo "🎨 检查资源文件..."
asset_dirs=(
    "assets/css"
    "assets/js"
    "assets/images"
)

for dir in "${asset_dirs[@]}"; do
    if [ -d "$dir" ]; then
        file_count=$(find "$dir" -type f | wc -l)
        check_ok "$dir ($file_count 个文件)"
        ((ok_count++))
    else
        check_error "缺失目录: $dir"
        ((error_count++))
    fi
done

echo ""

# 6. 检查文档文件
echo "📚 检查文档文件..."
doc_files=(
    "README.md"
    "AIRTABLE_SETUP_GUIDE.md"
    "DEPLOYMENT_COMPLETE_GUIDE.md"
    "GIT_REPOSITORY_SETUP.md"
    "PROJECT_SUMMARY.md"
)

for file in "${doc_files[@]}"; do
    if [ -f "$file" ]; then
        check_ok "$file"
        ((ok_count++))
    else
        check_warn "建议添加文档: $file"
        ((warn_count++))
    fi
done

echo ""

# 7. 检查环境变量模板
echo "🔐 检查环境变量配置..."
if [ -f ".env.example" ]; then
    required_vars=(
        "AIRTABLE_BASE_ID"
        "AIRTABLE_PERSONAL_ACCESS_TOKEN"
        "ADMIN_TOKEN"
        "ADMIN_EMAIL"
        "GITHUB_TOKEN"
    )
    
    missing_vars=()
    for var in "${required_vars[@]}"; do
        if grep -q "$var" .env.example; then
            check_ok "环境变量模板包含: $var"
            ((ok_count++))
        else
            missing_vars+=("$var")
            check_warn "环境变量模板缺失: $var"
            ((warn_count++))
        fi
    done
else
    check_error "缺失环境变量模板文件: .env.example"
    ((error_count++))
fi

echo ""

# 8. 检查JavaScript语法（简单检查）
echo "🔍 检查JavaScript文件..."
js_files=(
    "assets/js/main.js"
    "assets/js/language-switcher.js"
    "assets/js/news-data.js"
    "api/submit-article.js"
    "api/admin-articles.js"
)

for file in "${js_files[@]}"; do
    if [ -f "$file" ]; then
        # 简单的语法检查
        if node -c "$file" 2>/dev/null; then
            check_ok "JavaScript语法正确: $file"
            ((ok_count++))
        else
            check_warn "JavaScript语法可能有问题: $file"
            ((warn_count++))
        fi
    fi
done

echo ""

# 9. 检查大文件
echo "📊 检查文件大小..."
large_files=$(find . -type f -size +10M -not -path "./.git/*" 2>/dev/null)
if [ -z "$large_files" ]; then
    check_ok "没有发现超大文件 (>10MB)"
    ((ok_count++))
else
    check_warn "发现大文件:"
    echo "$large_files" | while read -r file; do
        size=$(du -h "$file" | cut -f1)
        check_warn "  $file ($size)"
    done
    ((warn_count++))
fi

echo ""

# 10. 网络连接检查（可选）
echo "🌐 检查网络连接..."
if ping -c 1 github.com >/dev/null 2>&1; then
    check_ok "GitHub连接正常"
    ((ok_count++))
else
    check_warn "无法连接到GitHub (网络问题或防火墙)"
    ((warn_count++))
fi

if ping -c 1 api.airtable.com >/dev/null 2>&1; then
    check_ok "Airtable连接正常"
    ((ok_count++))
else
    check_warn "无法连接到Airtable"
    ((warn_count++))
fi

echo ""
echo "============================================"
echo "📊 检查结果汇总:"
echo ""
check_ok "通过检查: $ok_count 项"
if [ $warn_count -gt 0 ]; then
    check_warn "警告项目: $warn_count 项"
fi
if [ $error_count -gt 0 ]; then
    check_error "错误项目: $error_count 项"
fi

echo ""

# 综合评估
total_checks=$((ok_count + warn_count + error_count))
success_rate=$((ok_count * 100 / total_checks))

if [ $error_count -eq 0 ] && [ $warn_count -eq 0 ]; then
    echo -e "${GREEN}🎉 恭喜！所有检查都通过了！系统配置完美！${NC}"
elif [ $error_count -eq 0 ]; then
    echo -e "${YELLOW}✅ 基本配置正确，有少量警告项需要注意${NC}"
    echo -e "${BLUE}📈 成功率: $success_rate%${NC}"
else
    echo -e "${RED}⚠️  发现 $error_count 个错误，需要修复后才能正常使用${NC}"
    echo -e "${BLUE}📈 成功率: $success_rate%${NC}"
fi

echo ""
echo "🚀 下一步操作建议:"

if [ $error_count -gt 0 ]; then
    echo "1. 修复上述错误项"
    echo "2. 重新运行检查: ./check-setup.sh"
elif [ ! -d ".git" ] || ! git remote | grep -q "^origin$"; then
    echo "1. 创建GitHub私有仓库"
    echo "2. 运行: ./setup-github.sh"
    echo "3. 配置GitHub Secrets (参考 GIT_REPOSITORY_SETUP.md)"
elif [ ! -f ".env" ]; then
    echo "1. 配置Airtable (参考 AIRTABLE_SETUP_GUIDE.md)"
    echo "2. 复制环境变量: cp .env.example .env"
    echo "3. 编辑 .env 文件，填入真实值"
else
    echo "1. 部署到Vercel (参考 DEPLOYMENT_COMPLETE_GUIDE.md)"
    echo "2. 测试完整投稿流程"
    echo "3. 配置自定义域名 (可选)"
fi

echo ""
echo "📖 详细文档:"
echo "   - GIT_REPOSITORY_SETUP.md (Git仓库配置)"
echo "   - AIRTABLE_SETUP_GUIDE.md (Airtable配置)"
echo "   - DEPLOYMENT_COMPLETE_GUIDE.md (部署指南)"
echo ""
echo "老梁出品，绝对靠谱！有问题随时联系！"