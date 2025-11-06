# 彩途金属网站 - 新闻更新操作指南

## 📋 目录
- [概述](#概述)
- [新闻数据文件位置](#新闻数据文件位置)
- [如何添加新闻](#如何添加新闻)
- [新闻字段说明](#新闻字段说明)
- [图片准备](#图片准备)
- [常见问题](#常见问题)

---

## 概述

彩途金属网站的新闻系统采用**静态数据文件**的方式管理，所有新闻内容存储在一个JavaScript文件中。更新新闻只需要编辑这个文件，无需数据库操作，简单快捷。

---

## 新闻数据文件位置

新闻数据文件路径：
```
/assets/js/news-data.js
```

---

## 如何添加新闻

### 步骤1：打开新闻数据文件

使用任何文本编辑器（推荐使用 VS Code、Sublime Text 或记事本）打开文件：
```
/assets/js/news-data.js
```

### 步骤2：找到新闻数组

在文件中找到 `const newsData = [...]` 部分，这里存储了所有新闻。

### 步骤3：添加新新闻

在数组的**最前面**添加新新闻（最新的新闻应该在最前面）：

```javascript
const newsData = [
    // ====== 在这里添加新新闻 ======
    {
        id: 'news-YYYYMMDD-001',  // 修改为当前日期，例如：news-20250106-001
        title: '您的新闻标题',
        titleEn: 'Your News Title in English',
        date: '2025-01-06',  // 修改为当前日期
        category: 'company',  // 新闻分类：company（公司新闻）/ industry（行业动态）/ exhibition（展会活动）
        image: '/assets/images/news/your-image.jpg',  // 新闻配图路径
        summary: '新闻摘要，大约100-150字，简要介绍新闻内容...',
        summaryEn: 'News summary in English, about 100-150 words...',
        content: `
            <h2>新闻正文标题</h2>
            <p>第一段内容...</p>
            <p>第二段内容...</p>
            
            <h3>小标题</h3>
            <p>更多内容...</p>
            
            <img src="/assets/images/news/detail-image.jpg" alt="图片描述" />
            <p>图片说明文字</p>
        `,
        contentEn: `
            <h2>News Article Title</h2>
            <p>First paragraph...</p>
            <p>Second paragraph...</p>
        `,
        tags: ['标签1', '标签2', '标签3'],
        tagsEn: ['Tag1', 'Tag2', 'Tag3']
    },
    // ====== 新新闻添加在上面 ======
    
    // 以下是现有的新闻，保持不变
    {
        id: 'news-20240915-001',
        title: '彩途金属荣获"2024年度优秀供应商"称号',
        // ... 其他字段
    },
    // ... 更多现有新闻
];
```

### 步骤4：保存文件

保存 `news-data.js` 文件后，刷新网站页面即可看到新添加的新闻。

---

## 新闻字段说明

| 字段 | 必填 | 说明 | 示例 |
|------|------|------|------|
| `id` | ✅ | 新闻唯一标识符，格式：`news-YYYYMMDD-NNN` | `news-20250106-001` |
| `title` | ✅ | 中文标题 | `彩途金属参加广州国际不锈钢展` |
| `titleEn` | ✅ | 英文标题 | `Caitu Metal at Guangzhou Stainless Steel Expo` |
| `date` | ✅ | 发布日期，格式：`YYYY-MM-DD` | `2025-01-06` |
| `category` | ✅ | 新闻分类 | `company` / `industry` / `exhibition` |
| `image` | ✅ | 新闻列表页缩略图路径 | `/assets/images/news/news-001.jpg` |
| `summary` | ✅ | 中文摘要（100-150字） | `彩途金属将于...` |
| `summaryEn` | ✅ | 英文摘要 | `Caitu Metal will...` |
| `content` | ✅ | 中文正文内容（HTML格式） | `<p>正文内容...</p>` |
| `contentEn` | ✅ | 英文正文内容（HTML格式） | `<p>Content...</p>` |
| `tags` | ❌ | 中文标签数组 | `['展会', '不锈钢', '新品发布']` |
| `tagsEn` | ❌ | 英文标签数组 | `['Exhibition', 'Stainless Steel']` |

### 分类说明

- **company**（公司新闻）：公司内部新闻、重要事件、荣誉奖项等
- **industry**（行业动态）：行业资讯、市场趋势、政策法规等
- **exhibition**（展会活动）：参展信息、活动预告、展会报道等

---

## 图片准备

### 图片存储位置

新闻图片统一存放在：
```
/assets/images/news/
```

### 图片规格建议

#### 列表页缩略图（image字段）
- **尺寸**：800×600像素（4:3比例）
- **格式**：JPG 或 PNG
- **大小**：不超过 200KB
- **命名**：使用有意义的英文名，如 `exhibition-2025-01.jpg`

#### 详情页内容图片
- **尺寸**：1200×800像素（或更大）
- **格式**：JPG 或 PNG
- **大小**：不超过 500KB

### 图片优化工具

推荐使用以下工具压缩图片：
- **TinyPNG**：https://tinypng.com/（在线压缩）
- **Squoosh**：https://squoosh.app/（在线压缩）
- **Photoshop**：存储为Web所用格式

---

## 完整示例

以下是一个完整的新闻条目示例：

```javascript
{
    id: 'news-20250106-001',
    title: '彩途金属成功参展2025广州国际不锈钢展览会',
    titleEn: 'Caitu Metal Successfully Participated in 2025 Guangzhou International Stainless Steel Exhibition',
    date: '2025-01-06',
    category: 'exhibition',
    image: '/assets/images/news/exhibition-2025-guangzhou.jpg',
    summary: '2025年1月5-7日，彩途金属携最新产品系列亮相广州国际不锈钢展览会。展会期间，我们展示了镜面不锈钢板、彩色不锈钢板、压花不锈钢板等多个系列产品，吸引了众多国内外客户的关注。公司总经理亲临现场，与客户深入交流，共话行业发展。',
    summaryEn: 'From January 5-7, 2025, Caitu Metal showcased its latest product series at the Guangzhou International Stainless Steel Exhibition. During the event, we displayed mirror stainless steel plates, colored stainless steel plates, embossed stainless steel plates and other product lines, attracting attention from numerous domestic and international clients.',
    content: `
        <h2>展会盛况</h2>
        <p>2025年1月5日，为期三天的广州国际不锈钢展览会在广州琶洲展馆隆重开幕。作为华南地区最具影响力的不锈钢行业展会，本届展会汇聚了来自全球20多个国家和地区的500余家参展企业。</p>
        
        <img src="/assets/images/news/exhibition-booth.jpg" alt="彩途金属展位" />
        <p class="image-caption">图：彩途金属展位吸引众多观众驻足</p>
        
        <h3>产品亮点</h3>
        <p>展会上，彩途金属重点展示了以下产品系列：</p>
        <ul>
            <li><strong>8K镜面不锈钢板</strong>：表面光洁度达到镜面效果，广泛应用于高端装饰领域</li>
            <li><strong>彩色不锈钢板</strong>：包括玫瑰金、钛金、黑钛等多种颜色，满足个性化需求</li>
            <li><strong>压花不锈钢板</strong>：拥有20多种纹理图案，防滑耐用</li>
            <li><strong>渐变色不锈钢板</strong>：独特的渐变色工艺，成为展会焦点</li>
        </ul>
        
        <h3>客户反馈</h3>
        <p>展会期间，我们接待了来自建筑装饰、家居家电、电梯制造等行业的200多位客户。许多客户对我们的产品质量和定制服务表示高度认可，现场达成多项合作意向。</p>
        
        <img src="/assets/images/news/exhibition-meeting.jpg" alt="洽谈现场" />
        <p class="image-caption">图：公司总经理与客户洽谈合作</p>
        
        <h3>未来展望</h3>
        <p>彩途金属将继续秉承"品质定制，高端之选"的理念，不断创新产品工艺，提升服务水平，为客户提供更优质的不锈钢材料解决方案。期待与更多合作伙伴携手共进，共创美好未来！</p>
    `,
    contentEn: `
        <h2>Exhibition Highlights</h2>
        <p>On January 5, 2025, the three-day Guangzhou International Stainless Steel Exhibition opened grandly at the Guangzhou Pazhou Exhibition Hall...</p>
        
        <h3>Product Highlights</h3>
        <p>At the exhibition, Caitu Metal showcased the following product series:</p>
        <ul>
            <li><strong>8K Mirror Stainless Steel Plate</strong></li>
            <li><strong>Colored Stainless Steel Plate</strong></li>
            <li><strong>Embossed Stainless Steel Plate</strong></li>
            <li><strong>Gradient Stainless Steel Plate</strong></li>
        </ul>
    `,
    tags: ['展会', '不锈钢', '广州', '产品展示'],
    tagsEn: ['Exhibition', 'Stainless Steel', 'Guangzhou', 'Product Showcase']
}
```

---

## 常见问题

### Q1：新闻没有显示怎么办？

**A**：请检查以下几点：
1. 确认已保存 `news-data.js` 文件
2. 刷新浏览器页面（按 Ctrl+F5 强制刷新）
3. 检查 `id` 字段是否唯一，不能与其他新闻重复
4. 检查 JavaScript 语法是否正确（逗号、引号是否配对）
5. 打开浏览器控制台（F12）查看是否有错误提示

### Q2：如何修改已发布的新闻？

**A**：
1. 在 `news-data.js` 中找到对应的新闻条目（通过id或标题查找）
2. 直接修改相应字段的内容
3. 保存文件并刷新页面

### Q3：如何删除新闻？

**A**：
1. 在 `news-data.js` 中找到要删除的新闻条目
2. 删除整个新闻对象（从 `{` 到 `}`，包括后面的逗号）
3. 保存文件并刷新页面

**注意**：删除新闻后，其对应的图片文件不会自动删除，如需清理可手动删除图片文件。

### Q4：如何调整新闻显示顺序？

**A**：新闻按照在数组中的顺序显示，越靠前的新闻越先显示。调整顺序：
1. 在 `news-data.js` 中剪切要移动的新闻对象
2. 粘贴到目标位置
3. 保存文件并刷新页面

### Q5：图片显示不出来怎么办？

**A**：
1. 检查图片路径是否正确（路径区分大小写）
2. 确认图片文件已上传到指定目录
3. 检查图片文件名是否包含中文或特殊字符（建议使用英文和数字）
4. 确认图片格式为 JPG 或 PNG

### Q6：HTML 内容中的格式如何处理？

**A**：在 `content` 字段中，可以使用以下HTML标签：

- `<h2>` 和 `<h3>`：标题
- `<p>`：段落
- `<ul>` 和 `<li>`：无序列表
- `<ol>` 和 `<li>`：有序列表
- `<strong>` 或 `<b>`：加粗
- `<em>` 或 `<i>`：斜体
- `<img>`：图片
- `<a>`：链接

**示例**：
```html
<h2>标题</h2>
<p>这是一段<strong>加粗的文字</strong>和<em>斜体的文字</em>。</p>
<ul>
    <li>列表项1</li>
    <li>列表项2</li>
</ul>
```

---

## 技术支持

如遇到问题无法解决，请联系：

- **技术支持邮箱**：support@caitumetal.com
- **电话**：+86 15918106567（彭小姐）

---

## 更新日志

- **2025-01-06**：创建新闻更新操作指南
- **2024-09-16**：网站新闻系统上线

---

**温馨提示**：
- 每次添加新闻前，建议先备份 `news-data.js` 文件
- 编辑时注意保持 JavaScript 语法的完整性（逗号、引号、括号等）
- 建议使用专业的代码编辑器（如 VS Code）进行编辑，可以自动检查语法错误
