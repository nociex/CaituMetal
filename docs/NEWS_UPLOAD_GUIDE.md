# 📤 新闻上传操作指南

## 概述
本指南帮助您快速将邮件投稿的新闻内容上传到网站。

---

## 🔄 完整工作流程

```
1. 收到邮件投稿
   ↓
2. 审核内容和图片
   ↓
3. 处理图片(压缩、重命名)
   ↓
4. 生成新闻HTML文件
   ↓
5. 上传图片到服务器
   ↓
6. 上传HTML文件
   ↓
7. 更新新闻列表
   ↓
8. 测试验证
```

---

## 📋 详细操作步骤

### 步骤1: 收到邮件后的初步审核

**审核要点:**
- [ ] 标题是否合适、吸引人
- [ ] 内容是否完整、无错别字
- [ ] 图片是否清晰、符合要求
- [ ] 分类是否准确
- [ ] 日期是否正确

**如需修改:** 直接回复邮件说明修改意见

---

### 步骤2: 图片处理

#### 2.1 下载邮件附件图片
将所有图片保存到临时文件夹

#### 2.2 图片压缩
使用在线工具或软件压缩:
- **在线工具:** https://tinypng.com/
- **目标大小:** 100-300KB/张
- **保持尺寸:** 宽度1200-1920px

#### 2.3 图片重命名
使用规范命名格式:
```
news-YYYYMMDD-序号.jpg

示例:
news-20240115-01.jpg  (新闻主图)
news-20240115-02.jpg  (配图1)
news-20240115-03.jpg  (配图2)
```

---

### 步骤3: 生成新闻HTML文件

#### 3.1 复制模板
复制 `/news-template.html` 作为新文件:
```bash
cp news-template.html news-detail-20240115-iso-certification.html
```

**文件命名规则:**
```
news-detail-YYYYMMDD-英文关键词.html

示例:
news-detail-20240115-iso-certification.html
news-detail-20240120-new-product-launch.html
```

#### 3.2 替换内容

打开新创建的HTML文件,按以下顺序替换:

**A. 页面标题和元信息 (第5-10行)**
```html
<title>新闻标题 - 彩途金属</title>
<meta name="description" content="新闻摘要内容" />
```

**B. 面包屑导航 (第78-86行)**
```html
<span>新闻标题</span>
```

**C. 新闻头部信息 (第92-100行)**
```html
<h1>新闻标题(中文)</h1>
<div class="news-meta">
    <span><i class="far fa-calendar"></i> 2024-01-15</span>
    <span><i class="far fa-folder"></i> 公司动态</span>
</div>
```

**D. 新闻主图 (第104-106行)**
```html
<img src="/assets/images/news/news-20240115-01.jpg" 
     alt="新闻标题" />
```

**E. 新闻正文 (第110-150行区域)**
替换为邮件中的正文内容,使用HTML标签:

```html
<div class="news-content">
    <h2>二级标题</h2>
    <p>段落内容...</p>
    
    <h3>三级标题</h3>
    <p>段落内容...</p>
    
    <!-- 插入配图 -->
    <div class="news-image">
        <img src="/assets/images/news/news-20240115-02.jpg" 
             alt="图片说明" />
        <p class="image-caption">图片说明文字</p>
    </div>
    
    <p>继续的段落内容...</p>
</div>
```

**F. 英文版本 (如果有,在中文版后面)**
```html
<div class="news-content" lang="en" style="display:none;">
    <h2>English Subtitle</h2>
    <p>English content...</p>
</div>
```

#### 3.3 内容格式化技巧

**段落:** 每段用 `<p>` 包裹
```html
<p>这是一个段落。</p>
```

**标题:** 
```html
<h2>主要章节标题</h2>
<h3>次要小节标题</h3>
```

**粗体/强调:**
```html
<strong>重要文字</strong>
```

**列表:**
```html
<ul>
    <li>列表项1</li>
    <li>列表项2</li>
</ul>
```

**引用:**
```html
<blockquote>
    <p>引用的文字内容</p>
</blockquote>
```

**插入图片:**
```html
<div class="news-image">
    <img src="/assets/images/news/news-20240115-02.jpg" 
         alt="图片描述" />
    <p class="image-caption">图片说明</p>
</div>
```

---

### 步骤4: 上传文件到服务器

#### 4.1 上传图片
将处理好的图片上传到:
```
/assets/images/news/
```

**上传方式:**
- FTP客户端(如FileZilla)
- SSH/SCP命令
- 服务器控制面板文件管理器

#### 4.2 上传HTML文件
将新闻HTML文件上传到:
```
/news/
```

**检查文件权限:** 确保文件可读(644权限)

---

### 步骤5: 更新新闻列表页

#### 5.1 编辑 news.html
在新闻列表区域 **最前面** 添加新闻卡片:

```html
<!-- 在第120行左右,<div class="grid grid-3"> 之后 -->

<div class="card">
    <div class="card-img">
        <img src="/assets/images/news/news-20240115-01.jpg" 
             alt="新闻标题" />
        <div class="card-date">2024-01-15</div>
    </div>
    <div class="card-body">
        <div class="card-category">公司动态</div>
        <h3>
            <a href="/news/news-detail-20240115-iso-certification.html">
                新闻标题(中文)
            </a>
        </h3>
        <p>新闻摘要内容,80-120字...</p>
        <a href="/news/news-detail-20240115-iso-certification.html" 
           class="btn-link">
            阅读更多 <i class="fas fa-arrow-right"></i>
        </a>
    </div>
</div>
```

#### 5.2 更新首页新闻(如果需要)
如果这条新闻特别重要,可以在 `index.html` 的新闻区域展示。

---

### 步骤6: 测试验证

#### 6.1 本地测试检查清单
- [ ] 新闻列表页能看到新新闻
- [ ] 点击新闻链接能正常打开详情页
- [ ] 标题、日期、分类显示正确
- [ ] 所有图片都能正常加载
- [ ] 图片清晰,加载速度快
- [ ] 正文格式正确,无乱码
- [ ] 面包屑导航正确
- [ ] 页面底部相关新闻推荐正常
- [ ] 移动端显示正常

#### 6.2 浏览器测试
在以下浏览器测试:
- Chrome/Edge (桌面+移动模式)
- Safari (iOS)
- 微信内置浏览器

#### 6.3 性能检查
- 页面加载速度 < 3秒
- 图片加载流畅,无卡顿
- 无JavaScript错误(F12开发者工具查看)

---

### 步骤7: 发布通知

测试无误后:
1. 回复投稿人邮件,告知已发布
2. 提供新闻链接
3. 在公司内部群通知(如需要)

---

## 🛠️ 常用工具和资源

### 图片处理工具
- **TinyPNG:** https://tinypng.com/ (在线压缩)
- **Squoosh:** https://squoosh.app/ (Google出品)
- **Photoshop/GIMP:** 专业图像处理

### FTP客户端
- **FileZilla:** https://filezilla-project.org/ (免费,跨平台)
- **WinSCP:** https://winscp.net/ (Windows)
- **Cyberduck:** https://cyberduck.io/ (Mac)

### 代码编辑器
- **VS Code:** https://code.visualstudio.com/
- **Sublime Text:** https://www.sublimetext.com/
- **Notepad++:** https://notepad-plus-plus.org/ (Windows)

### HTML格式化工具
- **在线格式化:** https://htmlformatter.com/

---

## ⚡ 快速参考

### 常见问题处理

**Q1: 图片显示不出来?**
- 检查文件路径是否正确
- 检查文件名大小写是否匹配
- 检查文件是否成功上传
- 清除浏览器缓存重试

**Q2: 页面样式错乱?**
- 检查HTML标签是否正确闭合
- 检查是否意外删除了重要的div标签
- 使用浏览器开发者工具检查CSS

**Q3: 移动端显示异常?**
- 图片是否使用响应式类名
- 检查viewport meta标签
- 使用Chrome移动设备模拟器测试

**Q4: 中英文切换不生效?**
- 检查lang属性是否正确
- 检查JavaScript是否正常加载
- 查看控制台是否有错误

---

## 📊 文件命名规范总结

| 类型 | 命名格式 | 示例 |
|------|---------|------|
| 新闻HTML | news-detail-YYYYMMDD-关键词.html | news-detail-20240115-iso-certification.html |
| 新闻图片 | news-YYYYMMDD-序号.jpg | news-20240115-01.jpg |
| 产品图片 | product-类别-名称.jpg | product-color-rose-gold.jpg |
| 工厂图片 | factory-区域-描述.jpg | factory-production-line-01.jpg |

---

## 💾 备份建议

**每次更新前:**
1. 备份被修改的文件(news.html, index.html)
2. 保留原始邮件和附件至少3个月
3. 记录更新日志

**备份文件命名:**
```
news.html.backup-20240115
index.html.backup-20240115
```

---

## 📞 技术支持

遇到问题请联系:  
**技术支持:** [您的联系方式]  
**工作时间:** 周一至周五 9:00-18:00

---

## 📝 更新日志模板

建议创建一个 `NEWS_UPDATE_LOG.txt` 记录每次更新:

```
[2024-01-15] 新增新闻: ISO9001认证
- 文件: news-detail-20240115-iso-certification.html
- 图片: 3张 (news-20240115-01/02/03.jpg)
- 上传人: 张三
- 备注: 首页也更新了此新闻

[2024-01-20] 新增新闻: 新产品发布
...
```

---

**祝您使用顺利!** 🎉
