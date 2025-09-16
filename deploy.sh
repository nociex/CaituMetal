#!/bin/bash

# ============================================
# Cloudflare部署脚本 - 老梁自动化神器
# ============================================

set -e  # 遇到错误立即停止

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 打印带颜色的消息
print_msg() {
    echo -e "${2}${1}${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# ASCII艺术标题
cat << "EOF"
╔═══════════════════════════════════════════════════════╗
║     佛山彩途金属 - Cloudflare部署工具 v1.0.0         ║
║           老梁出品，部署必成功！                      ║
╚═══════════════════════════════════════════════════════╝
EOF

# 检查命令是否存在
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# 步骤计数器
STEP=0
total_steps=10

step() {
    STEP=$((STEP + 1))
    echo ""
    print_msg "[$STEP/$total_steps] $1" "$BLUE"
    echo "----------------------------------------"
}

# 1. 检查前置条件
step "检查系统环境..."

if ! command_exists node; then
    print_error "Node.js未安装！请先安装Node.js 18+"
    echo "访问 https://nodejs.org 下载安装"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js版本过低！需要18+，当前版本：$(node -v)"
    exit 1
fi
print_success "Node.js版本检查通过：$(node -v)"

if ! command_exists npm; then
    print_error "npm未安装！"
    exit 1
fi
print_success "npm版本：$(npm -v)"

# 2. 安装Wrangler（如果需要）
step "检查Wrangler CLI..."

if ! command_exists wrangler; then
    print_warning "Wrangler未安装，正在安装..."
    npm install -g wrangler
    print_success "Wrangler安装成功"
else
    print_success "Wrangler已安装：$(wrangler --version)"
fi

# 3. 检查登录状态
step "检查Cloudflare登录状态..."

if ! wrangler whoami > /dev/null 2>&1; then
    print_warning "需要登录Cloudflare账号"
    print_info "即将打开浏览器进行登录..."
    sleep 2
    wrangler login
fi

ACCOUNT=$(wrangler whoami 2>/dev/null | grep "You are logged in" | sed 's/.*as //;s/ (.*//')
print_success "已登录账号：$ACCOUNT"

# 4. 进入Workers目录
step "准备Workers项目..."

cd workers || {
    print_error "workers目录不存在！"
    exit 1
}

# 5. 安装依赖
step "安装项目依赖..."

if [ ! -d "node_modules" ]; then
    print_info "安装npm依赖包..."
    npm install
else
    print_info "更新npm依赖包..."
    npm update
fi
print_success "依赖安装完成"

# 6. 检查配置文件
step "检查配置文件..."

if [ ! -f "wrangler.toml" ]; then
    print_error "wrangler.toml配置文件不存在！"
    exit 1
fi

# 检查是否有数据库ID配置
if grep -q "your-production-database-id-here" wrangler.toml; then
    print_warning "检测到wrangler.toml中有未配置的数据库ID"
    print_info "需要先创建D1数据库..."
    
    read -p "是否现在创建数据库？(y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        ./setup-database.sh
    else
        print_error "请先配置数据库ID后再运行部署"
        exit 1
    fi
fi

print_success "配置文件检查通过"

# 7. TypeScript类型检查
step "运行TypeScript类型检查..."

print_info "检查代码类型..."
npm run type-check || {
    print_error "TypeScript类型检查失败！请修复错误后重试"
    exit 1
}
print_success "类型检查通过"

# 8. 选择部署环境
step "选择部署环境..."

echo "请选择部署环境："
echo "1) 开发环境 (development)"
echo "2) 生产环境 (production)"
echo "3) 本地测试 (local dev)"
read -p "请输入选项 (1-3): " ENV_CHOICE

case $ENV_CHOICE in
    1)
        ENV="development"
        print_info "准备部署到开发环境..."
        ;;
    2)
        ENV="production"
        print_warning "准备部署到生产环境！"
        read -p "确认部署到生产环境？(yes/no) " -r
        if [ "$REPLY" != "yes" ]; then
            print_info "已取消部署"
            exit 0
        fi
        ;;
    3)
        print_info "启动本地开发服务器..."
        npm run dev
        exit 0
        ;;
    *)
        print_error "无效的选项"
        exit 1
        ;;
esac

# 9. 执行部署
step "部署到Cloudflare Workers..."

print_info "开始部署到 $ENV 环境..."

if [ "$ENV" = "production" ]; then
    npm run deploy:prod
else
    npm run deploy:dev
fi

# 10. 验证部署
step "验证部署结果..."

# 获取部署URL
if [ "$ENV" = "production" ]; then
    API_URL="https://www.caitumetal.com/api"
else
    API_URL="https://dev.caitumetal.com/api"
fi

print_info "测试API健康检查..."
sleep 3

# 测试健康检查端点
if curl -s "$API_URL/health" | grep -q "ok"; then
    print_success "API部署成功！"
else
    print_warning "API可能需要几秒钟才能生效，请稍后再试"
fi

# 打印部署信息
echo ""
echo "╔═══════════════════════════════════════════════════════╗"
echo "║                  🎉 部署完成！                        ║"
echo "╚═══════════════════════════════════════════════════════╝"
echo ""
print_success "部署环境：$ENV"
print_success "API地址：$API_URL"
echo ""
echo "后续操作："
echo "1. 查看实时日志：wrangler tail --env $ENV"
echo "2. 访问管理后台：$API_URL/../admin-review.html"
echo "3. 查看API文档：$API_URL"
echo ""
print_info "老梁提醒：记得测试所有功能，确保一切正常！"