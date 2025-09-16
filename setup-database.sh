#!/bin/bash

# ============================================
# Cloudflare D1数据库初始化脚本
# 老梁出品，一键搞定数据库！
# ============================================

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# 打印函数
print_error() { echo -e "${RED}❌ $1${NC}"; }
print_success() { echo -e "${GREEN}✅ $1${NC}"; }
print_info() { echo -e "${BLUE}ℹ️  $1${NC}"; }
print_warning() { echo -e "${YELLOW}⚠️  $1${NC}"; }

# 标题
cat << "EOF"
╔═══════════════════════════════════════════════════════╗
║       D1数据库初始化工具 - 老梁自动配置              ║
╚═══════════════════════════════════════════════════════╝
EOF

# 进入workers目录
cd workers 2>/dev/null || {
    print_error "workers目录不存在！"
    exit 1
}

# 步骤1：创建D1数据库
echo ""
print_info "步骤 1/5: 创建D1数据库"
echo "----------------------------------------"

# 检查是否已经创建了数据库
print_info "检查现有数据库..."
EXISTING_DBS=$(wrangler d1 list 2>/dev/null || echo "")

if echo "$EXISTING_DBS" | grep -q "caitu-metal-prod"; then
    print_warning "生产数据库已存在"
    PROD_DB_ID=$(echo "$EXISTING_DBS" | grep "caitu-metal-prod" | awk '{print $2}')
else
    print_info "创建生产环境数据库..."
    PROD_OUTPUT=$(wrangler d1 create caitu-metal-prod 2>&1)
    PROD_DB_ID=$(echo "$PROD_OUTPUT" | grep "database_id" | sed 's/.*= "//' | sed 's/"//')
    print_success "生产数据库创建成功"
fi

if echo "$EXISTING_DBS" | grep -q "caitu-metal-dev"; then
    print_warning "开发数据库已存在"
    DEV_DB_ID=$(echo "$EXISTING_DBS" | grep "caitu-metal-dev" | awk '{print $2}')
else
    print_info "创建开发环境数据库..."
    DEV_OUTPUT=$(wrangler d1 create caitu-metal-dev 2>&1)
    DEV_DB_ID=$(echo "$DEV_OUTPUT" | grep "database_id" | sed 's/.*= "//' | sed 's/"//')
    print_success "开发数据库创建成功"
fi

echo ""
echo "数据库ID："
echo "  生产环境: ${CYAN}$PROD_DB_ID${NC}"
echo "  开发环境: ${CYAN}$DEV_DB_ID${NC}"

# 步骤2：更新wrangler.toml
echo ""
print_info "步骤 2/5: 更新配置文件"
echo "----------------------------------------"

# 备份原配置
cp wrangler.toml wrangler.toml.backup
print_info "已备份原配置到 wrangler.toml.backup"

# 更新数据库ID
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    sed -i '' "s/your-production-database-id-here/$PROD_DB_ID/" wrangler.toml
    sed -i '' "s/your-development-database-id-here/$DEV_DB_ID/" wrangler.toml
else
    # Linux
    sed -i "s/your-production-database-id-here/$PROD_DB_ID/" wrangler.toml
    sed -i "s/your-development-database-id-here/$DEV_DB_ID/" wrangler.toml
fi

print_success "配置文件已更新"

# 步骤3：创建KV命名空间
echo ""
print_info "步骤 3/5: 创建KV存储"
echo "----------------------------------------"

# 检查现有KV
print_info "检查现有KV命名空间..."
EXISTING_KV=$(wrangler kv:namespace list 2>/dev/null || echo "")

# 创建CACHE_KV
if echo "$EXISTING_KV" | grep -q "CACHE_KV"; then
    print_warning "CACHE_KV已存在"
else
    print_info "创建CACHE_KV..."
    CACHE_OUTPUT=$(wrangler kv:namespace create "CACHE_KV" 2>&1)
    CACHE_ID=$(echo "$CACHE_OUTPUT" | grep "id = " | sed 's/.*id = "//' | sed 's/"//')
    
    CACHE_PREVIEW_OUTPUT=$(wrangler kv:namespace create "CACHE_KV" --preview 2>&1)
    CACHE_PREVIEW_ID=$(echo "$CACHE_PREVIEW_OUTPUT" | grep "preview_id = " | sed 's/.*preview_id = "//' | sed 's/"//')
    
    print_success "CACHE_KV创建成功"
    echo "  ID: $CACHE_ID"
    echo "  Preview ID: $CACHE_PREVIEW_ID"
    
    # 更新配置
    if [[ "$OSTYPE" == "darwin"* ]]; then
        sed -i '' "s/your-production-cache-kv-id-here/$CACHE_ID/" wrangler.toml
        sed -i '' "s/your-production-cache-kv-preview-id-here/$CACHE_PREVIEW_ID/" wrangler.toml
    else
        sed -i "s/your-production-cache-kv-id-here/$CACHE_ID/" wrangler.toml
        sed -i "s/your-production-cache-kv-preview-id-here/$CACHE_PREVIEW_ID/" wrangler.toml
    fi
fi

# 创建RATE_LIMIT_KV
if echo "$EXISTING_KV" | grep -q "RATE_LIMIT_KV"; then
    print_warning "RATE_LIMIT_KV已存在"
else
    print_info "创建RATE_LIMIT_KV..."
    RATE_OUTPUT=$(wrangler kv:namespace create "RATE_LIMIT_KV" 2>&1)
    RATE_ID=$(echo "$RATE_OUTPUT" | grep "id = " | sed 's/.*id = "//' | sed 's/"//')
    
    RATE_PREVIEW_OUTPUT=$(wrangler kv:namespace create "RATE_LIMIT_KV" --preview 2>&1)
    RATE_PREVIEW_ID=$(echo "$RATE_PREVIEW_OUTPUT" | grep "preview_id = " | sed 's/.*preview_id = "//' | sed 's/"//')
    
    print_success "RATE_LIMIT_KV创建成功"
    echo "  ID: $RATE_ID"
    echo "  Preview ID: $RATE_PREVIEW_ID"
    
    # 更新配置
    if [[ "$OSTYPE" == "darwin"* ]]; then
        sed -i '' "s/your-production-rate-limit-kv-id-here/$RATE_ID/" wrangler.toml
        sed -i '' "s/your-production-rate-limit-kv-preview-id-here/$RATE_PREVIEW_ID/" wrangler.toml
    else
        sed -i "s/your-production-rate-limit-kv-id-here/$RATE_ID/" wrangler.toml
        sed -i "s/your-production-rate-limit-kv-preview-id-here/$RATE_PREVIEW_ID/" wrangler.toml
    fi
fi

# 步骤4：初始化数据库Schema
echo ""
print_info "步骤 4/5: 初始化数据库表结构"
echo "----------------------------------------"

read -p "要初始化哪个环境的数据库？(dev/prod/both) " -r ENV_CHOICE

case $ENV_CHOICE in
    dev)
        print_info "初始化开发数据库..."
        wrangler d1 execute caitu-metal-dev --remote --file=./schema.sql
        print_success "开发数据库初始化完成"
        ;;
    prod)
        print_warning "即将初始化生产数据库！"
        read -p "确认初始化生产数据库？(yes/no) " -r
        if [ "$REPLY" = "yes" ]; then
            print_info "初始化生产数据库..."
            wrangler d1 execute caitu-metal-prod --remote --file=./schema.sql
            print_success "生产数据库初始化完成"
        else
            print_info "已跳过生产数据库初始化"
        fi
        ;;
    both)
        print_info "初始化开发数据库..."
        wrangler d1 execute caitu-metal-dev --remote --file=./schema.sql
        print_success "开发数据库初始化完成"
        
        print_warning "即将初始化生产数据库！"
        read -p "确认初始化生产数据库？(yes/no) " -r
        if [ "$REPLY" = "yes" ]; then
            print_info "初始化生产数据库..."
            wrangler d1 execute caitu-metal-prod --remote --file=./schema.sql
            print_success "生产数据库初始化完成"
        fi
        ;;
    *)
        print_warning "跳过数据库初始化"
        ;;
esac

# 步骤5：创建初始管理员账号
echo ""
print_info "步骤 5/5: 创建管理员账号"
echo "----------------------------------------"

read -p "是否创建初始管理员账号？(y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    # 创建初始数据SQL
    cat > init_data.sql << 'EOF'
-- 创建初始管理员账号
-- 默认用户名: admin
-- 默认密码: Admin@2024 (请立即修改！)

INSERT OR IGNORE INTO admins (
    username, 
    email, 
    password_hash,
    role, 
    display_name,
    is_active,
    created_at,
    updated_at
) VALUES (
    'admin',
    'admin@caitumetal.com',
    -- bcrypt hash of 'Admin@2024'
    '$2b$10$K7L1OJ0TfPQg7tZ5.mF.3OGkFcYp8dVZYKQa3/n3tG7r0LNq8UYqe',
    'super_admin',
    '超级管理员',
    1,
    datetime('now'),
    datetime('now')
);

-- 创建初始分类
INSERT OR IGNORE INTO categories (name, slug, description, sort_order, is_active, created_at)
VALUES 
    ('公司动态', 'company-news', '公司最新动态和公告', 1, 1, datetime('now')),
    ('行业资讯', 'industry-news', '不锈钢行业相关资讯', 2, 1, datetime('now')),
    ('技术分享', 'tech-sharing', '技术文章和经验分享', 3, 1, datetime('now')),
    ('产品新闻', 'product-news', '新产品发布和更新', 4, 1, datetime('now'));

-- 创建系统设置
INSERT OR IGNORE INTO settings (key, value, description, updated_at)
VALUES
    ('site_name', '佛山彩途金属有限公司', '网站名称', datetime('now')),
    ('site_url', 'https://www.caitumetal.com', '网站URL', datetime('now')),
    ('admin_email', 'admin@caitumetal.com', '管理员邮箱', datetime('now')),
    ('articles_per_page', '20', '每页文章数', datetime('now')),
    ('enable_comments', 'false', '是否启用评论', datetime('now')),
    ('enable_registration', 'false', '是否开放注册', datetime('now'));
EOF

    read -p "初始化哪个环境？(dev/prod/both) " -r INIT_ENV
    
    case $INIT_ENV in
        dev)
            wrangler d1 execute caitu-metal-dev --remote --file=./init_data.sql
            print_success "开发环境初始数据创建成功"
            ;;
        prod)
            print_warning "即将在生产环境创建管理员！"
            read -p "确认？(yes/no) " -r
            if [ "$REPLY" = "yes" ]; then
                wrangler d1 execute caitu-metal-prod --remote --file=./init_data.sql
                print_success "生产环境初始数据创建成功"
            fi
            ;;
        both)
            wrangler d1 execute caitu-metal-dev --remote --file=./init_data.sql
            wrangler d1 execute caitu-metal-prod --remote --file=./init_data.sql
            print_success "所有环境初始数据创建成功"
            ;;
    esac
    
    echo ""
    print_warning "默认管理员账号："
    echo "  用户名: ${CYAN}admin${NC}"
    echo "  密码: ${CYAN}Admin@2024${NC}"
    print_warning "请立即登录并修改密码！"
fi

# 完成
echo ""
echo "╔═══════════════════════════════════════════════════════╗"
echo "║              🎉 数据库初始化完成！                    ║"
echo "╚═══════════════════════════════════════════════════════╝"
echo ""
print_success "所有数据库和KV存储已创建并配置"
echo ""
echo "下一步："
echo "1. 设置环境变量（JWT_SECRET等）"
echo "   wrangler secret put JWT_SECRET"
echo "2. 部署Workers"
echo "   npm run deploy:dev"
echo "3. 测试API"
echo "   curl https://dev.caitumetal.com/api/health"
echo ""
print_info "老梁提醒：记得检查wrangler.toml确保所有ID都已正确配置！"