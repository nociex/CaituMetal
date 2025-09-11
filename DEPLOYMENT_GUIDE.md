# 彩途金属网站部署指南

## 一、文件更新清单

### 1. 新增文件（需要上传）
```
/assets/css/animations.css        # 动画效果样式
/assets/css/qrcode.css            # 二维码组件样式

/about-new.html                   # 新版关于我们页面
/products-new.html                # 新版产品中心页面
/contact-new.html                 # 新版联系我们页面
/factory-new.html                 # 新版工厂实景页面

/dist/news.html                   # 新闻列表页
/dist/news-detail.html           # 新闻详情页
/dist/assets/js/news-data.js    # 新闻数据管理

/NEWS_MANAGEMENT_GUIDE.md         # 新闻管理指南
/UPDATE_LOG.md                   # 更新日志
```

### 2. 更新文件（需要替换）
```
/assets/js/main.js               # 已优化：添加预加载、动画管理器
/assets/js/language-switcher.js  # 已优化：默认中文显示
/assets/css/style.css           # 已优化：导航栏半透明、轮播图样式
```

### 3. 需要删除的冗余页面
```
/media.html                      # 替换为news.html
/quality-control.html           # 质量控制页（内容已整合到关于我们）
```

## 二、页面替换说明

### 需要重命名的文件：
1. `about-new.html` → `about.html` （替换原文件）
2. `products-new.html` → `products.html` （替换原文件）
3. `contact-new.html` → `contact.html` （替换原文件）
4. `factory-new.html` → `factory.html` （替换原文件）
5. `dist/news.html` → `news.html` （移动到根目录）
6. `dist/news-detail.html` → `news-detail.html` （移动到根目录）

## 三、导航栏更新

所有页面的导航栏需要更新为：
```html
<ul class="nav-menu">
    <li><a href="/" class="nav-link">首页</a></li>
    <li><a href="/about.html" class="nav-link">关于我们</a></li>
    <li><a href="/products.html" class="nav-link">产品中心</a></li>
    <li><a href="/news.html" class="nav-link">新闻中心</a></li>
    <li><a href="/factory.html" class="nav-link">工厂实景</a></li>
    <li><a href="/contact.html" class="nav-link">联系我们</a></li>
</ul>
```

## 四、CSS引入更新

在所有HTML页面的`<head>`标签中添加：
```html
<link rel="stylesheet" href="/assets/css/animations.css">
<link rel="stylesheet" href="/assets/css/qrcode.css">
```

## 五、图片资源准备

### 需要准备的图片：
```
/assets/images/common/
├── logo-color.png              # 公司Logo
├── favicon.png                 # 网站图标

/assets/images/home/
├── carousel-01.jpg             # 首页轮播图1
├── carousel-02.jpg             # 首页轮播图2
├── carousel-03.jpg             # 首页轮播图3

/assets/images/about/
├── company-main.jpg            # 公司主图

/assets/images/products/
├── mirror-*.jpg                # 镜面系列产品图
├── brushed-*.jpg              # 拉丝系列产品图
├── sandblast-*.jpg            # 喷砂系列产品图
├── embossed-*.jpg             # 压花系列产品图
├── titanium-*.jpg             # 镀钛系列产品图
├── plate-*.jpg                # 平板系列产品图

/assets/images/factory/
├── storage/                    # 仓储中心图片（6张）
├── production/                 # 生产中心图片（6张）
├── testing/                   # 测试中心图片（6张）
├── office/                    # 办公环境图片（6张）

/assets/images/news/
├── news-*.jpg                  # 新闻配图

/assets/images/qr/
├── wechat-qr.png              # 微信二维码
├── official-qr.png            # 公众号二维码
```

## 六、功能配置

### 1. 百度地图API（联系页面）
在 `contact.html` 中找到 `YOUR_BAIDU_MAP_KEY`，替换为实际的百度地图API密钥。

申请地址：https://lbsyun.baidu.com/

### 2. 二维码配置
准备微信咨询和公众号二维码图片，放置到 `/assets/images/qr/` 目录。

## 七、新闻管理

### 添加新闻步骤：
1. 打开 `/assets/js/news-data.js`
2. 在 `newsData` 数组中添加新的新闻对象
3. 格式示例：
```javascript
{
    id: 7,
    title: "新闻标题",
    category: "company", // company/industry/tech
    date: "2024-09-15",
    author: "管理员",
    summary: "新闻摘要",
    content: "新闻正文内容...",
    image: "/assets/images/news/news-7.jpg",
    tags: ["标签1", "标签2"],
    views: 0,
    featured: false
}
```

详细说明请查看 `/NEWS_MANAGEMENT_GUIDE.md`

## 八、性能优化建议

1. **图片优化**：
   - 使用WebP格式（可选）
   - 压缩图片大小（建议使用TinyPNG）
   - 产品图片建议尺寸：800x600px
   - 新闻图片建议尺寸：1200x675px

2. **缓存配置**：
   - 配置服务器缓存头
   - 启用Gzip压缩
   - 使用CDN加速（可选）

3. **SEO优化**：
   - 确保每个页面有唯一的title和description
   - 添加sitemap.xml
   - 配置robots.txt

## 九、测试清单

部署前请测试以下功能：
- [ ] 首页轮播图正常切换
- [ ] 语言切换功能（中英文）
- [ ] 导航菜单响应式效果
- [ ] 关于我们页面标签切换
- [ ] 产品中心筛选功能
- [ ] 新闻列表分页和搜索
- [ ] 工厂实景图片放大功能
- [ ] 联系我们表单验证
- [ ] 地图显示正常
- [ ] 二维码显示正常
- [ ] 移动端适配效果

## 十、部署步骤

1. **备份现有网站**
2. **上传新文件到服务器**
3. **重命名新版页面（去掉-new后缀）**
4. **更新所有导航链接**
5. **测试所有功能**
6. **清除浏览器缓存**
7. **监控网站运行状态**

## 十一、后续维护

1. **定期更新新闻内容**（每周至少1-2篇）
2. **更新产品图片和信息**
3. **收集客户留言并及时回复**
4. **监控网站访问数据**
5. **定期备份网站文件和数据**

## 联系技术支持

如遇到技术问题，请：
1. 查看 `/UPDATE_LOG.md` 了解更新详情
2. 查看 `/NEWS_MANAGEMENT_GUIDE.md` 了解新闻管理
3. 检查浏览器控制台是否有错误信息

---

**部署完成后，您的网站将拥有：**
- ✅ 现代化的设计风格
- ✅ 优化的加载性能
- ✅ 完善的新闻系统
- ✅ 专业的产品展示
- ✅ 直观的工厂实景
- ✅ 便捷的联系方式

祝您的网站运营顺利！🚀