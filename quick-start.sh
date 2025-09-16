#!/bin/bash

# ============================================
# 快速开始脚本 - 一键部署到Cloudflare
# 老梁终极神器，5分钟上线！
# ============================================

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
MAGENTA='\033[0;35m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

# 打印函数
print_error() { echo -e "${RED}❌ $1${NC}"; }
print_success() { echo -e "${GREEN}✅ $1${NC}"; }
print_info() { echo -e "${BLUE}ℹ️  $1${NC}"; }
print_warning() { echo -e "${YELLOW}⚠️  $1${NC}"; }
print_step() { echo -e "\n${MAGENTA}▶ $1${NC}\n"; }

# 炫酷标题
clear
cat << "EOF"

     ______     ______     __     ______   __  __    
    /\  ___\   /\  __ \   /\ \   /\__  _\ /\ \/\ \   
    \ \ \____  \ \  __ \  \ \ \  \/_/\ \/ \ \ \_\ \  
     \ \_____\  \ \_\ \_\  \ \_\    \ \_\  \ \_____\ 
      \/_____/   \/_/\/_/   \/_/     \/_/   \/_____/ 
                                                      
     __    __     ______     ______   ______     __       
    /\ "-./  \   /\  ___\   /\__  _\ /\  __ \   /\ \      
    \ \ \-./\ \  \ \  __\   \/_/\ \/ \ \  __ \  \ \ \____ 
     \ \_\ \ \_\  \ \_____\    \ \_\  \ \_\ \_\  \ \_____\
      \/_/  \/_/   \/_____/     \/_/   \/_/\/_/   \/_____/

    ⚡ Cloudflare 快速部署工具 v1.0.0 ⚡
    老梁出品，5分钟上线不是梦！

EOF

sleep 2

# 检查操作系统
OS="Unknown"
if [[ "$OSTYPE" == "darwin"* ]]; then
    OS="macOS"
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    OS="Linux"
else
    print_warning "未知操作系统：$OSTYPE"
fi
print_info "检测到系统：$OS"

# 主菜单
show_menu() {
    echo ""
    echo "╔═══════════════════════════════════════════════════════╗"
    echo "║                   选择操作                           ║"
    echo "╠═══════════════════════════════════════════════════════╣"
    echo "║  1. 🚀 全新安装（推荐首次使用）                       ║"
    echo "║  2. 📦 仅安装依赖                                    ║"
    echo "║  3. 🗄️  仅初始化数据库                               ║"
    echo "║  4. 🔧 仅配置环境变量                                ║"
    echo "║  5. 🌐 部署到Cloudflare                              ║"
    echo "║  6. 🧪 本地测试运行                                  ║"
    echo "║  7. 📊 查看部署状态                                  ║"
    echo "║  8. 🔄 更新代码并重新部署                            ║"
    echo "║  9. ❌ 退出                                          ║"
    echo "╚═══════════════════════════════════════════════════════╝"
    echo ""
    read -p "请选择 (1-9): " choice
}

# 全新安装
full_install() {
    print_step "开始全新安装流程"
    
    # 1. 检查Node.js
    print_info "检查Node.js环境..."
    if ! command -v node &> /dev/null; then
        print_error "Node.js未安装！"
        echo "请访问 https://nodejs.org 下载安装Node.js 18+"
        exit 1
    fi
    NODE_VERSION=$(node -v)
    print_success "Node.js版本: $NODE_VERSION"
    
    # 2. 安装Wrangler
    print_info "安装Cloudflare CLI工具..."
    if ! command -v wrangler &> /dev/null; then
        npm install -g wrangler
    fi
    print_success "Wrangler已安装"
    
    # 3. 登录Cloudflare
    print_info "登录Cloudflare账号..."
    if ! wrangler whoami &> /dev/null; then
        wrangler login
    fi
    print_success "已登录Cloudflare"
    
    # 4. 安装项目依赖
    print_info "安装项目依赖..."
    cd workers
    npm install
    cd ..
    print_success "依赖安装完成"
    
    # 5. 初始化数据库
    print_info "初始化数据库..."
    chmod +x setup-database.sh
    ./setup-database.sh
    
    # 6. 设置环境变量
    setup_env_vars
    
    # 7. 部署
    print_info "准备部署..."
    chmod +x deploy.sh
    ./deploy.sh
    
    print_success "🎉 全新安装完成！"
}

# 设置环境变量
setup_env_vars() {
    print_step "配置环境变量"
    
    cd workers
    
    # 生成JWT密钥
    print_info "生成JWT密钥..."
    JWT_SECRET=$(openssl rand -base64 32)
    echo "JWT_SECRET: $JWT_SECRET"
    
    read -p "是否保存此JWT密钥到Cloudflare？(y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "$JWT_SECRET" | wrangler secret put JWT_SECRET
        print_success "JWT_SECRET已保存"
    fi
    
    # 设置管理员令牌
    print_info "设置管理员API令牌..."
    read -p "请输入管理员API令牌（留空自动生成）: " ADMIN_TOKEN
    if [ -z "$ADMIN_TOKEN" ]; then
        ADMIN_TOKEN=$(openssl rand -base64 24)
        echo "生成的令牌: $ADMIN_TOKEN"
    fi
    echo "$ADMIN_TOKEN" | wrangler secret put ADMIN_TOKEN
    print_success "ADMIN_TOKEN已保存"
    
    # 邮件服务配置
    print_info "配置邮件服务（可选）..."
    echo "1) SendGrid"
    echo "2) Resend"
    echo "3) 跳过"
    read -p "选择邮件服务 (1-3): " mail_choice
    
    case $mail_choice in
        1)
            read -p "输入SendGrid API Key: " SENDGRID_KEY
            echo "$SENDGRID_KEY" | wrangler secret put SENDGRID_API_KEY
            print_success "SendGrid配置完成"
            ;;
        2)
            read -p "输入Resend API Key: " RESEND_KEY
            echo "$RESEND_KEY" | wrangler secret put RESEND_API_KEY
            print_success "Resend配置完成"
            ;;
        *)
            print_info "跳过邮件服务配置"
            ;;
    esac
    
    cd ..
}

# 查看状态
check_status() {
    print_step "检查部署状态"
    
    echo "1. D1数据库："
    wrangler d1 list
    
    echo ""
    echo "2. KV命名空间："
    wrangler kv:namespace list
    
    echo ""
    echo "3. Workers状态："
    cd workers
    wrangler deployments list
    cd ..
    
    echo ""
    print_info "测试API端点..."
    
    # 测试健康检查
    PROD_URL="https://www.caitumetal.com/api/health"
    DEV_URL="https://dev.caitumetal.com/api/health"
    
    echo "生产环境："
    curl -s "$PROD_URL" || echo "未部署或未配置"
    
    echo ""
    echo "开发环境："
    curl -s "$DEV_URL" || echo "未部署或未配置"
}

# 本地测试
local_test() {
    print_step "启动本地测试服务器"
    
    cd workers
    print_info "启动本地服务器..."
    print_info "访问 http://localhost:8787 进行测试"
    print_info "按 Ctrl+C 停止服务器"
    npm run dev
}

# 主循环
while true; do
    show_menu
    
    case $choice in
        1)
            full_install
            ;;
        2)
            print_step "安装依赖"
            cd workers && npm install && cd ..
            print_success "依赖安装完成"
            ;;
        3)
            print_step "初始化数据库"
            chmod +x setup-database.sh
            ./setup-database.sh
            ;;
        4)
            setup_env_vars
            ;;
        5)
            print_step "部署到Cloudflare"
            chmod +x deploy.sh
            ./deploy.sh
            ;;
        6)
            local_test
            ;;
        7)
            check_status
            ;;
        8)
            print_step "更新并重新部署"
            cd workers
            npm update
            npm run deploy:prod
            cd ..
            print_success "更新部署完成"
            ;;
        9)
            print_info "感谢使用！记得star项目哦～"
            exit 0
            ;;
        *)
            print_error "无效选项，请重新选择"
            ;;
    esac
    
    echo ""
    read -p "按Enter键继续..." -r
done