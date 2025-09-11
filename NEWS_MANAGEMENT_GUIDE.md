# 彩途金属新闻中心管理指南

## 概述

这份指南将详细说明如何管理彩途金属新闻中心的内容，包括添加新闻、编辑现有新闻、删除新闻以及图片管理等操作。

## 文件结构

新闻中心由以下文件组成：

```
/dist/
├── news.html                    # 新闻列表页面
├── news-detail.html            # 新闻详情页面模板
├── assets/
│   └── js/
│       └── news-data.js        # 新闻数据管理文件
└── assets/
    └── images/
        └── news/               # 新闻图片目录
            ├── default-news.jpg
            ├── company-award-2024.jpg
            ├── antibacterial-tech.jpg
            └── ...
```

## 新闻数据结构

每条新闻包含以下字段：

```javascript
{
    id: 'news-001',                    // 唯一标识符
    title: '新闻标题',                  // 新闻标题
    category: 'company',              // 分类：company、industry、tech
    excerpt: '新闻摘要...',            // 新闻摘要
    content: '<div>...</div>',        // 新闻详细内容（HTML格式）
    image: '/assets/images/news/...',  // 新闻配图路径
    publishDate: '2024-09-10',        // 发布日期（YYYY-MM-DD格式）
    author: '彩途金属',                // 作者
    views: 1250,                      // 浏览量
    tags: ['标签1', '标签2'],          // 标签数组
    featured: true                    // 是否为推荐新闻
}
```

## 新闻分类说明

| 分类代码 | 中文名称 | 英文名称 | 颜色 | 用途 |
|---------|---------|---------|------|------|
| company | 公司新闻 | Company News | 蓝色 | 公司内部动态、获奖、活动等 |
| industry | 行业动态 | Industry News | 黄色 | 行业趋势、市场分析、政策等 |
| tech | 技术文章 | Technical Articles | 红色 | 技术分享、产品介绍、工艺解析 |

## 管理操作

### 1. 添加新新闻

#### 步骤一：准备新闻内容

1. **确定新闻基本信息**
   - 标题：简洁明了，建议不超过30个字符
   - 分类：根据内容选择合适的分类
   - 摘要：120-150字的简要描述
   - 作者：通常为"彩途金属"或具体部门名称
   - 标签：3-5个相关关键词

2. **准备新闻图片**
   - 尺寸建议：1200x600像素（2:1比例）
   - 格式：JPG或PNG
   - 大小：不超过500KB
   - 命名：使用有意义的文件名，如`company-award-2024.jpg`

#### 步骤二：添加图片文件

将准备好的图片上传到 `/dist/assets/images/news/` 目录下。

#### 步骤三：编辑数据文件

打开 `/dist/assets/js/news-data.js` 文件，在 `articles` 数组中添加新的新闻对象：

```javascript
// 在 articles 数组的开头添加新新闻（最新的在前面）
const NewsData = {
    articles: [
        // 新新闻添加在这里
        {
            id: 'news-007',  // 使用递增的编号
            title: '您的新闻标题',
            category: 'company',  // 选择合适的分类
            excerpt: '新闻摘要内容，简要描述新闻要点...',
            content: `
                <div class="article-content">
                    <img src="/assets/images/news/您的图片.jpg" alt="图片描述" class="article-image">
                    
                    <p>新闻正文第一段...</p>
                    
                    <h3>子标题</h3>
                    <p>相关内容...</p>
                    
                    <ul>
                        <li>要点一</li>
                        <li>要点二</li>
                    </ul>
                </div>
            `,
            image: '/assets/images/news/您的图片.jpg',
            publishDate: '2024-09-11',  // 使用当前日期
            author: '彩途金属',
            views: 0,  // 新新闻浏览量从0开始
            tags: ['标签1', '标签2', '标签3'],
            featured: false  // 是否设为推荐新闻
        },
        // 其他现有新闻...
    ],
    // ...
};
```

#### 步骤四：验证添加结果

1. 保存文件后，在浏览器中打开 `/news.html`
2. 检查新新闻是否正确显示在列表中
3. 点击新闻链接，确认详情页面正常显示
4. 测试分类筛选和搜索功能

### 2. 编辑现有新闻

#### 步骤一：找到目标新闻

在 `news-data.js` 中通过新闻ID或标题找到要编辑的新闻对象。

#### 步骤二：修改新闻内容

直接修改新闻对象的相应字段：

```javascript
{
    id: 'news-001',
    title: '修改后的标题',  // 修改标题
    category: 'industry',  // 修改分类
    excerpt: '修改后的摘要...',  // 修改摘要
    content: `
        <div class="article-content">
            <!-- 修改后的内容 -->
        </div>
    `,
    // 其他字段...
    tags: ['新标签1', '新标签2'],  // 修改标签
    featured: true  // 修改推荐状态
}
```

#### 步骤三：更新图片（如需要）

如果需要更换图片：
1. 上传新图片到 `/dist/assets/images/news/` 目录
2. 修改新闻对象中的 `image` 字段
3. 更新 `content` 中的图片路径

### 3. 删除新闻

#### 方法一：软删除（推荐）

将新闻的 `published` 字段设为 `false`（需要先在数据结构中添加此字段）：

```javascript
{
    id: 'news-001',
    // ...其他字段
    published: false  // 设为false隐藏新闻
}
```

然后修改获取新闻的函数，过滤掉未发布的新闻。

#### 方法二：物理删除

直接从 `articles` 数组中删除对应的新闻对象：

```javascript
// 找到要删除的新闻对象，将其从数组中移除
const NewsData = {
    articles: [
        // 保留其他新闻，删除目标新闻对象
    ],
    // ...
};
```

**注意：**物理删除是不可逆的，建议先备份原文件。

### 4. 图片管理

#### 图片规范

1. **尺寸要求**
   - 主图：1200x600像素（列表页缩略图）
   - 内容图：最大宽度800像素（详情页内容图）

2. **格式要求**
   - 支持：JPG、PNG
   - 推荐：JPG（文件更小）
   - 避免：GIF、WebP（兼容性考虑）

3. **大小要求**
   - 主图：300-500KB
   - 内容图：100-300KB

#### 图片优化建议

1. **使用图片压缩工具**
   - 在线工具：TinyPNG、Squoosh
   - 离线工具：Photoshop、GIMP

2. **命名规范**
   ```
   图片类型-描述-日期.jpg
   
   示例：
   company-award-2024.jpg        # 公司获奖图片
   tech-antibacterial-process.jpg # 技术文章配图
   industry-market-analysis-q3.jpg # 行业分析图表
   ```

3. **存储结构**
   ```
   /assets/images/news/
   ├── company/          # 公司新闻图片
   ├── industry/         # 行业动态图片
   ├── tech/            # 技术文章图片
   └── default-news.jpg  # 默认图片
   ```

#### 图片处理示例

```javascript
// 在新闻内容中使用图片
content: `
    <div class="article-content">
        <!-- 主要配图 -->
        <img src="/assets/images/news/company-award-2024.jpg" 
             alt="彩途金属获奖现场" 
             class="article-image">
        
        <p>新闻正文...</p>
        
        <!-- 内容中的图片 -->
        <img src="/assets/images/news/award-ceremony.jpg" 
             alt="颁奖仪式" 
             style="max-width: 100%; height: auto; margin: 20px 0;">
    </div>
`
```

## 高级功能

### 1. 新闻置顶

设置 `featured: true` 可以将新闻设为推荐（高亮显示）：

```javascript
{
    // ...其他字段
    featured: true  // 设为推荐新闻
}
```

推荐新闻会：
- 在列表页显示"推荐"标识
- 在相关推荐中优先显示

### 2. 浏览量统计

系统会自动统计浏览量，但你也可以手动调整：

```javascript
{
    // ...其他字段
    views: 1500  // 手动设置浏览量
}
```

### 3. 标签管理

合理使用标签可以提高新闻的可发现性：

```javascript
{
    // ...其他字段
    tags: [
        '企业荣誉',    // 通用标签
        '技术创新',    // 主题标签
        '行业认可'     // 相关标签
    ]
}
```

**标签建议：**
- 每条新闻3-5个标签
- 使用常用的标签词汇
- 避免过于细化的标签

### 4. SEO优化

#### 标题优化
- 包含关键词
- 长度控制在30字符以内
- 具有吸引力和描述性

#### 摘要优化
- 120-150字的精炼描述
- 包含主要关键词
- 能够独立说明新闻要点

#### 内容优化
- 使用合适的HTML标签结构
- 图片添加alt属性
- 内容层次清晰

### 5. 发布流程建议

1. **内容审核**
   - 检查内容准确性
   - 确认图片版权
   - 验证链接有效性

2. **技术检查**
   - 验证HTML格式
   - 检查图片路径
   - 测试响应式显示

3. **SEO检查**
   - 标题关键词
   - 摘要描述
   - 图片alt属性

4. **发布验证**
   - 列表页显示正常
   - 详情页内容完整
   - 相关功能正常

## 常见问题

### Q1: 新添加的新闻不显示？
**解决方案：**
1. 检查JSON语法是否正确（注意逗号、引号）
2. 确认新闻对象是否添加到数组中
3. 检查浏览器缓存，尝试强制刷新（Ctrl+F5）

### Q2: 图片显示不出来？
**解决方案：**
1. 检查图片文件是否上传到正确目录
2. 确认图片路径是否正确（注意大小写）
3. 检查图片文件名是否包含特殊字符

### Q3: 新闻内容格式错乱？
**解决方案：**
1. 检查HTML标签是否正确闭合
2. 使用模板字符串（反引号）包裹内容
3. 确保特殊字符正确转义

### Q4: 搜索功能找不到新闻？
**解决方案：**
1. 检查新闻标题、摘要、标签是否包含搜索关键词
2. 确认搜索功能JavaScript代码正常运行
3. 清除浏览器缓存重新测试

### Q5: 分页显示异常？
**解决方案：**
1. 检查新闻总数是否正确
2. 确认分页配置参数
3. 验证分页JavaScript逻辑

## 备份与恢复

### 定期备份

建议定期备份 `news-data.js` 文件：

```bash
# 创建备份
cp news-data.js news-data-backup-$(date +%Y%m%d).js
```

### 版本控制

如果使用Git版本控制：

```bash
# 提交新闻更新
git add assets/js/news-data.js
git commit -m "更新新闻：添加XXX新闻"
git push
```

## 联系支持

如果在使用过程中遇到技术问题，请联系：

- **技术支持**：开发团队
- **内容审核**：市场部
- **图片处理**：设计部

---

**最后更新**：2024年9月11日  
**文档版本**：v1.0  
**维护者**：彩途金属技术团队