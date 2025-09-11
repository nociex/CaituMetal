#!/bin/bash

# 彩途金属网站本地预览脚本

echo "🚀 启动彩途金属网站预览..."
echo ""

# 检查Python版本
if command -v python3 &> /dev/null; then
    PYTHON_CMD="python3"
elif command -v python &> /dev/null; then
    PYTHON_CMD="python"
else
    echo "❌ 错误：未找到Python，请先安装Python"
    exit 1
fi

# 设置端口号
PORT=8080

# 检查端口是否被占用
if lsof -Pi :$PORT -sTCP:LISTEN -t >/dev/null ; then
    echo "⚠️  端口 $PORT 已被占用，尝试使用端口 8081..."
    PORT=8081
fi

echo "📁 网站目录: $(pwd)"
echo "🌐 访问地址: http://localhost:$PORT"
echo ""
echo "✨ 主要更新："
echo "   - 新标语: '行者无疆，精彩在途'"
echo "   - 背景切换器: 点击右下角按钮切换5种背景"
echo "   - 背景选项: 水波纹、蜂窝纹理、工厂全景、公司正门、金色展示"
echo ""
echo "📝 按 Ctrl+C 停止服务器"
echo "----------------------------------------"
echo ""

# 启动HTTP服务器
cd "$(dirname "$0")"
$PYTHON_CMD -m http.server $PORT