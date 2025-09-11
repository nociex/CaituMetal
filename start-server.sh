#!/bin/bash
# 启动本地HTTP服务器

PORT=8080

# 检查端口是否被占用
while lsof -Pi :$PORT -sTCP:LISTEN -t >/dev/null ; do
    echo "端口 $PORT 已被占用，尝试下一个端口..."
    PORT=$((PORT + 1))
done

echo "🚀 正在启动彩途金属网站..."
echo "📁 网站目录: $(pwd)"
echo "🌐 服务器地址: http://localhost:$PORT"
echo ""
echo "✨ 最新更新："
echo "   - 品牌标语: '行者无疆，精彩在途'"
echo "   - 背景切换: 点击右下角网格按钮切换背景"
echo "   - 5种背景: 水波纹、蜂窝纹理、工厂全景、公司正门、金色展示"
echo ""
echo "📝 按 Ctrl+C 停止服务器"
echo "----------------------------------------"

# 切换到脚本所在目录
cd "$(dirname "$0")"

# 启动Python HTTP服务器
python3 -m http.server $PORT