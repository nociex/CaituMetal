# Airtable数据库配置教程

> 老梁出品，绝对靠谱！跟住呢个教程做，小白都能搞掂Airtable！

## 概述

呢个教程会教你点样设置Airtable作为内容管理数据库，配合网站嘅投稿系统使用。整个流程：用户投稿 → Airtable存储 → 邮件通知 → 审批发布 → 自动更新网站。

## 第一步：注册Airtable账户

### 1.1 注册账户
1. 去 [airtable.com](https://airtable.com) 
2. 点击 "Sign up for free"
3. 填写邮箱、密码，或者用Google账户登录
4. 验证邮箱地址

### 1.2 创建工作空间
1. 登录后点击 "Create a workspace"
2. 起个名字，比如 "彩途金属内容管理"
3. 选择 "Personal" 计划（免费版就够用）

## 第二步：创建数据库（Base）

### 2.1 新建Base
1. 在工作空间中点击 "Create a base"
2. 选择 "Start from scratch"
3. 命名为 "文章投稿管理"
4. 选择一个图标和颜色

### 2.2 设计数据表结构

删掉默认嘅字段，重新创建以下字段：

#### 主要字段：
| 字段名 | 字段类型 | 配置说明 |
|--------|----------|----------|
| **文章标题** | Single line text | 必填字段 |
| **文章内容** | Long text | 必填，支持富文本 |
| **作者姓名** | Single line text | 必填 |
| **作者邮箱** | Email | 必填，用于通知 |
| **作者电话** | Phone number | 可选 |
| **文章分类** | Single select | 选项：公司动态、行业资讯、技术分享、产品新闻 |
| **关键词** | Multiple select | 用于SEO，可以添加多个标签 |
| **投稿时间** | Created time | 自动填充 |
| **审批状态** | Single select | 选项：待审批、已批准、已拒绝、已发布 |
| **审批人** | Single line text | 记录审批人姓名 |
| **审批时间** | Date | 审批通过时间 |
| **发布时间** | Date | 文章发布时间 |
| **文章ID** | Autonumber | 自动生成唯一ID |
| **SEO描述** | Long text | 文章描述，用于meta标签 |
| **缩略图URL** | URL | 文章配图链接 |
| **文章URL** | URL | 发布后的文章链接 |
| **备注** | Long text | 审批意见或其他备注 |

#### 详细配置步骤：

1. **文章标题**
   - 点击 "+" 添加字段
   - 选择 "Single line text"
   - 名称：文章标题
   - 设置为必填：勾选 "Required"

2. **文章内容**
   - 字段类型：Long text
   - 勾选 "Enable rich text formatting"（支持格式化）
   - 设置为必填

3. **文章分类**
   - 字段类型：Single select
   - 添加选项：
     - 公司动态（颜色：蓝色）
     - 行业资讯（颜色：绿色）
     - 技术分享（颜色：紫色）
     - 产品新闻（颜色：橙色）

4. **关键词**
   - 字段类型：Multiple select
   - 可以预先添加常用标签：不锈钢、加工、质量、技术、创新等

5. **审批状态**
   - 字段类型：Single select
   - 添加选项：
     - 待审批（颜色：黄色）
     - 已批准（颜色：绿色）
     - 已拒绝（颜色：红色）
     - 已发布（颜色：蓝色）
   - 设置默认值：待审批

6. **投稿时间**
   - 字段类型：Created time
   - 自动记录记录创建时间

## 第三步：配置视图（Views）

### 3.1 创建多个视图方便管理

1. **全部投稿**（默认视图）
   - 显示所有记录
   - 按投稿时间降序排列

2. **待审批**
   - 过滤条件：审批状态 = 待审批
   - 按投稿时间升序排列（优先处理早期投稿）

3. **已发布**
   - 过滤条件：审批状态 = 已发布
   - 按发布时间降序排列

4. **被拒绝**
   - 过滤条件：审批状态 = 已拒绝
   - 用于统计和分析

### 3.2 设置视图步骤：

1. 点击表格左上角的 "Grid view"
2. 选择 "Create new view"
3. 选择 "Grid"
4. 命名（如"待审批"）
5. 点击 "Filter" 添加过滤条件
6. 点击 "Sort" 设置排序规则

## 第四步：获取API密钥

### 4.1 生成个人访问令牌（Personal Access Token）

1. 点击右上角头像 → "Developer hub"
2. 点击 "Personal access tokens"
3. 点击 "Create new token"
4. 填写信息：
   - Token name：彩途金属网站集成
   - Description：用于网站投稿系统的API访问
   - Scopes：勾选以下权限
     - `data.records:read`（读取记录）
     - `data.records:write`（写入记录）
     - `schema.bases:read`（读取数据库结构）
5. 选择可访问的Base：选择刚创建的"文章投稿管理"
6. 点击 "Create token"
7. **重要：立即复制并保存token，离开页面后无法再查看**

### 4.2 获取Base ID

1. 访问 [airtable.com/api](https://airtable.com/api)
2. 找到并点击你的"文章投稿管理"数据库
3. 在API文档中可以看到Base ID（格式类似：appXXXXXXXXXXXXXX）
4. 复制并保存Base ID

### 4.3 获取Table ID

1. 在API文档页面，Table ID就是表格名称或ID
2. 如果使用默认表格，Table ID通常是 "tblXXXXXXXXXXXXXX"
3. 也可以直接使用表格名称，如 "Table 1"

## 第五步：测试API连接

### 5.1 使用curl测试（命令行）

```bash
curl "https://api.airtable.com/v0/YOUR_BASE_ID/YOUR_TABLE_NAME" \
  -H "Authorization: Bearer YOUR_PERSONAL_ACCESS_TOKEN"
```

替换其中的：
- `YOUR_BASE_ID`：你的Base ID
- `YOUR_TABLE_NAME`：表格名称
- `YOUR_PERSONAL_ACCESS_TOKEN`：你的访问令牌

### 5.2 成功响应示例

```json
{
  "records": [
    {
      "id": "recXXXXXXXXXXXXXX",
      "fields": {
        "文章标题": "示例文章",
        "审批状态": "待审批"
      },
      "createdTime": "2024-09-11T03:22:00.000Z"
    }
  ]
}
```

## 第六步：配置自动化（可选）

### 6.1 设置新记录通知

1. 在Airtable中点击 "Automations"
2. 点击 "Create automation"
3. 触发器选择 "When record created"
4. 动作选择 "Send email"
5. 配置邮件：
   - To：管理员邮箱
   - Subject：新投稿待审批 - {文章标题}
   - Message：包含投稿详情的模板

### 6.2 设置审批状态变更通知

1. 触发器：When record updated
2. 条件：审批状态字段发生变化
3. 动作：发送邮件给作者
4. 邮件模板根据审批结果定制

## 第七步：环境变量配置

创建 `.env` 文件（用于本地开发）：

```env
# Airtable配置
AIRTABLE_PERSONAL_ACCESS_TOKEN=patXXXXXXXXXXXXXX
AIRTABLE_BASE_ID=appXXXXXXXXXXXXXX
AIRTABLE_TABLE_ID=tblXXXXXXXXXXXXXX

# 邮件配置（用于通知）
ADMIN_EMAIL=admin@caitumetal.com
SMTP_HOST=smtp.qq.com
SMTP_PORT=587
SMTP_USER=your_email@qq.com
SMTP_PASS=your_email_password

# GitHub配置（用于自动发布）
GITHUB_TOKEN=ghp_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
GITHUB_REPO=your-username/caitu-metal-website
GITHUB_BRANCH=main
```

## 第八步：权限和安全设置

### 8.1 Base共享权限

1. 点击Base右上角的 "Share"
2. 设置权限级别：
   - Creator：完全权限（管理员）
   - Editor：可编辑（内容管理员）
   - Commenter：只能评论（审稿人）
   - Read only：只读（普通查看者）

### 8.2 API安全注意事项

- ✅ 使用Personal Access Token而非API Key
- ✅ 设置最小权限原则
- ✅ 定期轮换访问令牌
- ✅ 不要在前端代码中暴露令牌
- ✅ 使用环境变量存储敏感信息

## 常见问题解答

### Q1: 免费版Airtable有什么限制？
- 每个Base最多1,200条记录
- 每月API调用限制：5请求/秒，100,000请求/月
- 2GB附件存储空间
- 对于一般企业网站完全够用

### Q2: 如果超出免费限制怎么办？
- 升级到Plus计划（$10/月）
- 获得更多记录数和API配额
- 或者考虑数据归档策略

### Q3: 数据安全怎么保障？
- Airtable使用SSL加密传输
- 数据存储在AWS云端
- 支持单点登录（SSO）
- 可以设置详细的权限控制

### Q4: 如何备份数据？
- 使用Airtable的CSV导出功能
- 通过API定期同步到其他数据库
- 设置自动化备份脚本

### Q5: API调用失败怎么排查？
1. 检查访问令牌是否正确
2. 确认Base ID和Table ID
3. 检查API权限设置
4. 查看错误响应中的具体信息
5. 检查API调用频率限制

## 下一步

完成Airtable配置后，你可以：

1. 测试通过API创建记录
2. 开发投稿表单界面
3. 集成邮件通知系统
4. 设置GitHub自动化发布
5. 创建管理后台界面

---

**老梁温馨提示**：

- 初次设置建议先用测试数据验证所有功能
- 正式使用前记得备份重要数据
- 有问题就检查API文档和错误日志
- 切记保护好你的访问令牌，泄露了就要重新生成

呢个教程够详细啦，按步骤做绝对冇问题！有疑问随时问老梁！