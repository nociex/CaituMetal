// Vercel Serverless Function for Article Submission
// 处理文章投稿的后端API

export default async function handler(req, res) {
    // 设置CORS头
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    // 处理预检请求
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    
    // 只允许POST请求
    if (req.method !== 'POST') {
        return res.status(405).json({ error: '只允许POST请求' });
    }
    
    try {
        const {
            title,
            category,
            content,
            description,
            keywords,
            thumbnailUrl,
            authorName,
            authorEmail,
            authorPhone,
            notes
        } = req.body;
        
        // 基础验证
        if (!title || !category || !content || !authorName || !authorEmail) {
            return res.status(400).json({ 
                error: '缺少必填字段',
                required: ['title', 'category', 'content', 'authorName', 'authorEmail']
            });
        }
        
        // 邮箱格式验证
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(authorEmail)) {
            return res.status(400).json({ error: '邮箱格式不正确' });
        }
        
        // 准备Airtable数据
        const airtableData = {
            fields: {
                '文章标题': title,
                '文章内容': content,
                '作者姓名': authorName,
                '作者邮箱': authorEmail,
                '作者电话': authorPhone || '',
                '文章分类': category,
                '关键词': keywords ? keywords.split(',').map(k => k.trim()) : [],
                'SEO描述': description || '',
                '缩略图URL': thumbnailUrl || '',
                '审批状态': '待审批',
                '备注': notes || ''
            }
        };
        
        // 调用Airtable API
        const airtableResponse = await submitToAirtable(airtableData);
        
        if (airtableResponse.success) {
            // 发送通知邮件给管理员
            await sendNotificationEmail({
                title,
                authorName,
                authorEmail,
                category,
                recordId: airtableResponse.id
            });
            
            return res.status(200).json({
                success: true,
                message: '投稿提交成功！我们会在3个工作日内完成审核。',
                id: airtableResponse.id
            });
        } else {
            throw new Error(airtableResponse.error || 'Airtable提交失败');
        }
        
    } catch (error) {
        console.error('投稿处理错误:', error);
        return res.status(500).json({
            error: '服务器内部错误，请稍后重试',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
}

// 提交到Airtable
async function submitToAirtable(data) {
    const AIRTABLE_BASE_ID = process.env.AIRTABLE_BASE_ID;
    const AIRTABLE_TABLE_ID = process.env.AIRTABLE_TABLE_ID || 'Table%201';
    const AIRTABLE_TOKEN = process.env.AIRTABLE_PERSONAL_ACCESS_TOKEN;
    
    if (!AIRTABLE_BASE_ID || !AIRTABLE_TOKEN) {
        throw new Error('Airtable配置缺失');
    }
    
    const url = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${AIRTABLE_TABLE_ID}`;
    
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${AIRTABLE_TOKEN}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            console.error('Airtable API错误:', errorData);
            throw new Error(`Airtable API错误: ${response.status}`);
        }
        
        const result = await response.json();
        return {
            success: true,
            id: result.id,
            data: result
        };
    } catch (error) {
        console.error('Airtable请求失败:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

// 发送通知邮件
async function sendNotificationEmail({ title, authorName, authorEmail, category, recordId }) {
    const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
    const SMTP_CONFIG = {
        host: process.env.SMTP_HOST || 'smtp.qq.com',
        port: parseInt(process.env.SMTP_PORT) || 587,
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    };
    
    if (!ADMIN_EMAIL || !SMTP_CONFIG.user || !SMTP_CONFIG.pass) {
        console.warn('邮件配置缺失，跳过邮件通知');
        return;
    }
    
    try {
        // 这里可以集成邮件服务，比如使用nodemailer
        // 或者使用第三方邮件API如SendGrid、Mailgun等
        
        const emailData = {
            to: ADMIN_EMAIL,
            subject: `新投稿待审批：${title}`,
            html: `
                <h2>新文章投稿</h2>
                <p><strong>文章标题：</strong>${title}</p>
                <p><strong>文章分类：</strong>${category}</p>
                <p><strong>作者姓名：</strong>${authorName}</p>
                <p><strong>作者邮箱：</strong>${authorEmail}</p>
                <p><strong>投稿时间：</strong>${new Date().toLocaleString('zh-CN')}</p>
                <hr>
                <p>请登录Airtable审核此投稿：</p>
                <p>记录ID：${recordId}</p>
                <p><a href="https://airtable.com">前往Airtable</a></p>
            `
        };
        
        // 实际发送邮件的逻辑
        console.log('应该发送邮件:', emailData);
        
    } catch (error) {
        console.error('邮件发送失败:', error);
        // 邮件发送失败不应该影响主流程
    }
}

// 输入验证辅助函数
function validateInput(data) {
    const errors = [];
    
    if (!data.title || data.title.length < 5 || data.title.length > 100) {
        errors.push('文章标题长度应在5-100字符之间');
    }
    
    if (!data.content || data.content.length < 50) {
        errors.push('文章内容至少需要50个字符');
    }
    
    if (!data.authorName || data.authorName.length < 2) {
        errors.push('作者姓名至少需要2个字符');
    }
    
    const validCategories = ['公司动态', '行业资讯', '技术分享', '产品新闻'];
    if (!data.category || !validCategories.includes(data.category)) {
        errors.push('请选择有效的文章分类');
    }
    
    return errors;
}