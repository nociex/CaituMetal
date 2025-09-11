// Vercel Serverless Function for Admin Article Management
// 管理员文章审批后端API

export default async function handler(req, res) {
    // 设置CORS头
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    // 处理预检请求
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    
    try {
        // 简单的权限验证
        const authResult = validateAdminAuth(req);
        if (!authResult.success) {
            return res.status(401).json({ error: authResult.error });
        }
        
        switch (req.method) {
            case 'GET':
                return await handleGetArticles(req, res);
            case 'PUT':
                return await handleUpdateArticle(req, res);
            case 'POST':
                return await handleCreateArticle(req, res);
            case 'DELETE':
                return await handleDeleteArticle(req, res);
            default:
                return res.status(405).json({ error: '不支持的请求方法' });
        }
    } catch (error) {
        console.error('API错误:', error);
        return res.status(500).json({
            error: '服务器内部错误',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
}

// 验证管理员权限
function validateAdminAuth(req) {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
        return { success: false, error: '缺少授权头' };
    }
    
    // 简单的Bearer token验证
    const token = authHeader.replace('Bearer ', '');
    const expectedToken = process.env.ADMIN_TOKEN || 'caitu2024admin';
    
    if (token !== expectedToken) {
        return { success: false, error: '无效的管理员令牌' };
    }
    
    return { success: true };
}

// 获取文章列表
async function handleGetArticles(req, res) {
    const { status, category, page = 1, limit = 20 } = req.query;
    
    try {
        const articles = await fetchArticlesFromAirtable({
            status,
            category,
            page: parseInt(page),
            limit: parseInt(limit)
        });
        
        return res.status(200).json({
            success: true,
            data: articles.records,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: articles.total
            }
        });
    } catch (error) {
        throw new Error('获取文章列表失败: ' + error.message);
    }
}

// 更新文章状态
async function handleUpdateArticle(req, res) {
    const { recordId } = req.query;
    const updateData = req.body;
    
    if (!recordId) {
        return res.status(400).json({ error: '缺少记录ID' });
    }
    
    try {
        // 验证更新数据
        const validationResult = validateUpdateData(updateData);
        if (!validationResult.success) {
            return res.status(400).json({ error: validationResult.error });
        }
        
        const result = await updateArticleInAirtable(recordId, updateData);
        
        if (result.success) {
            // 如果状态变更，发送通知邮件
            if (updateData.status) {
                await sendStatusChangeNotification(result.data, updateData.status);
            }
            
            // 如果状态为"已批准"，触发发布流程
            if (updateData.status === '已批准') {
                await triggerPublishWorkflow(recordId, result.data);
            }
            
            return res.status(200).json({
                success: true,
                data: result.data,
                message: '更新成功'
            });
        } else {
            throw new Error(result.error);
        }
    } catch (error) {
        throw new Error('更新文章失败: ' + error.message);
    }
}

// 创建新文章（管理员直接添加）
async function handleCreateArticle(req, res) {
    const articleData = req.body;
    
    try {
        const validationResult = validateArticleData(articleData);
        if (!validationResult.success) {
            return res.status(400).json({ error: validationResult.error });
        }
        
        const result = await createArticleInAirtable(articleData);
        
        return res.status(201).json({
            success: true,
            data: result.data,
            message: '文章创建成功'
        });
    } catch (error) {
        throw new Error('创建文章失败: ' + error.message);
    }
}

// 删除文章
async function handleDeleteArticle(req, res) {
    const { recordId } = req.query;
    
    if (!recordId) {
        return res.status(400).json({ error: '缺少记录ID' });
    }
    
    try {
        const result = await deleteArticleFromAirtable(recordId);
        
        return res.status(200).json({
            success: true,
            message: '文章删除成功'
        });
    } catch (error) {
        throw new Error('删除文章失败: ' + error.message);
    }
}

// 从Airtable获取文章
async function fetchArticlesFromAirtable({ status, category, page, limit }) {
    const AIRTABLE_BASE_ID = process.env.AIRTABLE_BASE_ID;
    const AIRTABLE_TABLE_ID = process.env.AIRTABLE_TABLE_ID || 'Table%201';
    const AIRTABLE_TOKEN = process.env.AIRTABLE_PERSONAL_ACCESS_TOKEN;
    
    if (!AIRTABLE_BASE_ID || !AIRTABLE_TOKEN) {
        throw new Error('Airtable配置缺失');
    }
    
    // 构建查询参数
    const params = new URLSearchParams();
    
    // 添加过滤条件
    const filterFormulas = [];
    if (status) {
        filterFormulas.push(`{审批状态} = '${status}'`);
    }
    if (category) {
        filterFormulas.push(`{文章分类} = '${category}'`);
    }
    
    if (filterFormulas.length > 0) {
        params.append('filterByFormula', `AND(${filterFormulas.join(', ')})`);
    }
    
    // 排序和分页
    params.append('sort[0][field]', '投稿时间');
    params.append('sort[0][direction]', 'desc');
    params.append('maxRecords', limit.toString());
    
    if (page > 1) {
        params.append('offset', ((page - 1) * limit).toString());
    }
    
    const url = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${AIRTABLE_TABLE_ID}?${params}`;
    
    const response = await fetch(url, {
        headers: {
            'Authorization': `Bearer ${AIRTABLE_TOKEN}`,
            'Content-Type': 'application/json'
        }
    });
    
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Airtable API错误: ${errorData.error?.message || response.status}`);
    }
    
    const data = await response.json();
    
    return {
        records: data.records,
        total: data.records.length // Airtable免费版没有总数，这里简化处理
    };
}

// 更新Airtable中的文章
async function updateArticleInAirtable(recordId, updateData) {
    const AIRTABLE_BASE_ID = process.env.AIRTABLE_BASE_ID;
    const AIRTABLE_TABLE_ID = process.env.AIRTABLE_TABLE_ID || 'Table%201';
    const AIRTABLE_TOKEN = process.env.AIRTABLE_PERSONAL_ACCESS_TOKEN;
    
    // 映射前端字段到Airtable字段
    const fields = {};
    if (updateData.status) fields['审批状态'] = updateData.status;
    if (updateData.reviewer) fields['审批人'] = updateData.reviewer;
    if (updateData.reviewNotes) fields['备注'] = updateData.reviewNotes;
    if (updateData.publishTime) fields['发布时间'] = updateData.publishTime;
    if (updateData.articleUrl) fields['文章URL'] = updateData.articleUrl;
    
    // 添加审批时间
    if (updateData.status && updateData.status !== '待审批') {
        fields['审批时间'] = new Date().toISOString();
    }
    
    const url = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${AIRTABLE_TABLE_ID}/${recordId}`;
    
    const response = await fetch(url, {
        method: 'PATCH',
        headers: {
            'Authorization': `Bearer ${AIRTABLE_TOKEN}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ fields })
    });
    
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Airtable更新失败: ${errorData.error?.message || response.status}`);
    }
    
    const result = await response.json();
    return { success: true, data: result };
}

// 在Airtable中创建文章
async function createArticleInAirtable(articleData) {
    const AIRTABLE_BASE_ID = process.env.AIRTABLE_BASE_ID;
    const AIRTABLE_TABLE_ID = process.env.AIRTABLE_TABLE_ID || 'Table%201';
    const AIRTABLE_TOKEN = process.env.AIRTABLE_PERSONAL_ACCESS_TOKEN;
    
    const fields = {
        '文章标题': articleData.title,
        '文章内容': articleData.content,
        '作者姓名': articleData.authorName,
        '作者邮箱': articleData.authorEmail,
        '作者电话': articleData.authorPhone || '',
        '文章分类': articleData.category,
        '关键词': articleData.keywords ? articleData.keywords.split(',').map(k => k.trim()) : [],
        'SEO描述': articleData.description || '',
        '缩略图URL': articleData.thumbnailUrl || '',
        '审批状态': articleData.status || '待审批',
        '备注': articleData.notes || ''
    };
    
    const url = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${AIRTABLE_TABLE_ID}`;
    
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${AIRTABLE_TOKEN}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ fields })
    });
    
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Airtable创建失败: ${errorData.error?.message || response.status}`);
    }
    
    const result = await response.json();
    return { success: true, data: result };
}

// 从Airtable删除文章
async function deleteArticleFromAirtable(recordId) {
    const AIRTABLE_BASE_ID = process.env.AIRTABLE_BASE_ID;
    const AIRTABLE_TABLE_ID = process.env.AIRTABLE_TABLE_ID || 'Table%201';
    const AIRTABLE_TOKEN = process.env.AIRTABLE_PERSONAL_ACCESS_TOKEN;
    
    const url = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${AIRTABLE_TABLE_ID}/${recordId}`;
    
    const response = await fetch(url, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${AIRTABLE_TOKEN}`
        }
    });
    
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Airtable删除失败: ${errorData.error?.message || response.status}`);
    }
    
    return { success: true };
}

// 验证更新数据
function validateUpdateData(data) {
    const validStatuses = ['待审批', '已批准', '已拒绝', '已发布'];
    
    if (data.status && !validStatuses.includes(data.status)) {
        return { success: false, error: '无效的审批状态' };
    }
    
    return { success: true };
}

// 验证文章数据
function validateArticleData(data) {
    const required = ['title', 'content', 'authorName', 'authorEmail', 'category'];
    
    for (const field of required) {
        if (!data[field]) {
            return { success: false, error: `缺少必填字段: ${field}` };
        }
    }
    
    const validCategories = ['公司动态', '行业资讯', '技术分享', '产品新闻'];
    if (!validCategories.includes(data.category)) {
        return { success: false, error: '无效的文章分类' };
    }
    
    return { success: true };
}

// 发送状态变更通知
async function sendStatusChangeNotification(articleData, newStatus) {
    const authorEmail = articleData.fields['作者邮箱'];
    const title = articleData.fields['文章标题'];
    
    let subject, message;
    
    switch (newStatus) {
        case '已批准':
            subject = `好消息！您的投稿《${title}》已通过审核`;
            message = `
                <h2>投稿审核通过</h2>
                <p>恭喜您！您投稿的文章《${title}》已通过我们的审核，即将发布到彩途金属官网。</p>
                <p>感谢您的分享！</p>
            `;
            break;
        case '已拒绝':
            subject = `关于您的投稿《${title}》的审核结果`;
            message = `
                <h2>投稿审核结果</h2>
                <p>很抱歉，您投稿的文章《${title}》未能通过审核。</p>
                <p>如有疑问，请联系我们。</p>
            `;
            break;
        case '已发布':
            subject = `您的文章《${title}》已发布！`;
            message = `
                <h2>文章发布成功</h2>
                <p>您的文章《${title}》已成功发布到彩途金属官网。</p>
                <p>查看文章：<a href="${articleData.fields['文章URL'] || '#'}">点击查看</a></p>
                <p>感谢您的贡献！</p>
            `;
            break;
        default:
            return;
    }
    
    // 这里集成邮件发送服务
    try {
        await sendEmail({
            to: authorEmail,
            subject,
            html: message
        });
    } catch (error) {
        console.error('邮件发送失败:', error);
    }
}

// 触发发布工作流
async function triggerPublishWorkflow(recordId, articleData) {
    const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
    const GITHUB_REPO = process.env.GITHUB_REPO;
    
    if (!GITHUB_TOKEN || !GITHUB_REPO) {
        console.warn('GitHub配置缺失，无法触发自动发布');
        return;
    }
    
    try {
        // 触发GitHub Actions工作流
        const workflowData = {
            ref: 'main',
            inputs: {
                article_id: recordId,
                action: 'publish',
                title: articleData.fields['文章标题'],
                category: articleData.fields['文章分类']
            }
        };
        
        const response = await fetch(
            `https://api.github.com/repos/${GITHUB_REPO}/actions/workflows/publish-article.yml/dispatches`,
            {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${GITHUB_TOKEN}`,
                    'Accept': 'application/vnd.github.v3+json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(workflowData)
            }
        );
        
        if (!response.ok) {
            throw new Error(`GitHub API错误: ${response.status}`);
        }
        
        console.log('发布工作流已触发');
    } catch (error) {
        console.error('触发发布工作流失败:', error);
    }
}

// 发送邮件（需要集成具体的邮件服务）
async function sendEmail({ to, subject, html }) {
    // 这里可以集成SendGrid、Mailgun、腾讯云邮件等服务
    console.log('发送邮件:', { to, subject });
    
    // 示例：使用SendGrid
    /*
    const sgMail = require('@sendgrid/mail');
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
    
    const msg = {
        to,
        from: process.env.FROM_EMAIL,
        subject,
        html
    };
    
    await sgMail.send(msg);
    */
}