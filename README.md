# 佛山彩途金属有限公司官网 / Foshan Caitu Metal Co., Ltd. Official Website

## 项目说明 / Project Description

这是佛山彩途金属有限公司的官方网站，采用现代化的静态网站架构，支持中英文双语切换，完全响应式设计，适合部署到Cloudflare Pages或任何静态网站托管服务。

This is the official website of Foshan Caitu Metal Co., Ltd., built with modern static website architecture, supporting Chinese-English bilingual switching, fully responsive design, suitable for deployment to Cloudflare Pages or any static website hosting service.

## ✅ 已完成更新 / Completed Updates

### 主要功能更新
- **首页重构**：按照grandstainless.cn参考设计，包含轮播图、业务中心、产品应用、生产加工、新闻资讯等模块
- **产品中心优化**：新增侧边栏导航，包含4大产品系列（彩色板、压花板、卷板、不锈钢制品）
- **联系页面地图**：集成百度地图定位展示工厂位置
- **图片路径修复**：所有图片路径已更正并优化
- **极限压缩优化**：部署包从35MB优化至4MB，完全符合CloudFlare Pages 25MB限制

## 项目结构 / Project Structure

```
CaituMetal/
├── dist/                      # 🚀 优化后的部署文件夹 (4MB)
│   ├── index.html            # 首页
│   ├── products.html         # 产品中心  
│   ├── about.html            # 关于我们
│   ├── factory.html          # 工厂实景
│   ├── media.html            # 媒体中心
│   ├── contact.html          # 联系我们
│   └── assets/               # 优化后的资源
│       ├── css/              # 样式文件
│       ├── js/               # JavaScript
│       └── images/           # 压缩图片
│
├── assets/                    # 原始资源文件 (35MB)
├── 网站素材包/                # 设计素材文件
├── optimize-extreme.sh        # 极限优化脚本
├── deploy.sh                  # 部署脚本
└── README.md                  # 本文档
```

## 主要功能 / Key Features

- ✅ **中英文双语** / Bilingual (Chinese & English)
- ✅ **响应式设计** / Responsive Design
- ✅ **SEO优化** / SEO Optimized
- ✅ **图片优化** / Optimized Images (4MB total)
- ✅ **固定侧边栏** / Fixed Sidebar with Contact Info
- ✅ **产品侧边导航** / Product Sidebar Navigation
- ✅ **地图集成** / Map Integration
- ✅ **现代化架构** / Modern Architecture

## 技术栈 / Tech Stack

- HTML5
- CSS3 (Grid, Flexbox, CSS Variables)
- JavaScript (ES6+)
- ImageMagick (图片优化)
- 静态网站生成 / Static Site Generation

## 部署说明 / Deployment

### 快速部署 Quick Deployment

```bash
# 1. 生成优化的部署包 (4MB)
./optimize-extreme.sh

# 2. 本地测试
cd dist
python3 -m http.server 8000
# 访问 http://localhost:8000

# 3. 部署到CloudFlare Pages
```

### Cloudflare Pages 部署步骤

1. 登录 Cloudflare Dashboard
2. 选择 Pages > 创建项目
3. 连接 Git 仓库或直接上传 `dist` 文件夹
4. 构建设置：
   - 构建命令：留空（静态网站）
   - 构建输出目录：`dist`
5. 部署

### 其他静态托管服务

本网站可以部署到任何支持静态网站的托管服务：
- GitHub Pages
- Netlify
- Vercel
- AWS S3 + CloudFront
- 阿里云 OSS

## 优化说明 / Optimization Details

### 图片优化策略
- **产品图片**：400x400px, 40% 质量
- **轮播图**：600x300px, 50% 质量
- **其他图片**：600x600px, 45% 质量
- **PNG转JPG**：非透明图片全部转换为JPG格式
- **总体积**：从35MB优化至4MB

### 性能优化
- 图片懒加载
- CSS/JS 最小化
- 响应式图片
- 浏览器缓存优化

## 维护指南 / Maintenance Guide

### 更新内容
1. 编辑对应的HTML文件
2. 如需更新图片，将新图片放入 `assets/images/` 对应目录
3. 运行优化脚本：`./optimize-extreme.sh`
4. 测试：`cd dist && python3 -m http.server 8000`
5. 部署到CloudFlare Pages

### 添加新产品
1. 将产品图片添加到 `assets/images/products/` 对应系列文件夹
2. 编辑 `products.html` 添加产品信息
3. 运行 `./optimize-extreme.sh` 重新生成部署包
4. 部署更新

## 联系信息 / Contact Information

**佛山彩途金属有限公司 / Foshan Caitu Metal Co., Ltd.**

- 地址 / Address: 广东省佛山市顺德区陈村镇广隆工业十四路4号12A
- 电话 / Phone: +86 15918106567 彭小姐
- 电话 / Phone: +86 13802686508 戴先生
- 邮箱 / Email: 35291430@qq.com
- 网址 / Website: https://www.caitumetal.com

## 版权信息 / Copyright

© 2024 佛山彩途金属有限公司 版权所有 / All Rights Reserved

---

*最后更新 / Last Updated: 2024-08-28*