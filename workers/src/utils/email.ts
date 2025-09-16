/**
 * 邮件服务工具
 * 老梁出品，邮件通知精准到位！
 */

import type { Env } from '@/types';

/**
 * 邮件配置接口
 */
interface EmailConfig {
  from: string;
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

/**
 * 邮件模板类型
 */
type EmailTemplate = 
  | 'new-article-submission'
  | 'article-approved'
  | 'article-rejected'
  | 'article-published'
  | 'password-reset'
  | 'admin-login-alert';

/**
 * 邮件模板数据
 */
interface TemplateData {
  [key: string]: any;
}

/**
 * 邮件发送结果
 */
interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

/**
 * 发送邮件主函数
 */
export async function sendEmail(env: Env, config: EmailConfig): Promise<EmailResult> {
  try {
    // 使用Cloudflare的邮件发送服务或第三方服务
    if (env.MAIL_SERVICE === 'sendgrid') {
      return await sendViaSendGrid(env, config);
    } else if (env.MAIL_SERVICE === 'resend') {
      return await sendViaResend(env, config);
    } else if (env.MAIL_SERVICE === 'log') {
      // 开发模式：只记录日志，不真正发送
      return await logEmailOnly(env, config);
    } else {
      // 默认使用日志模式（不需要配置任何邮件服务）
      return await logEmailOnly(env, config);
    }
  } catch (error) {
    console.error('Email sending failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : '邮件发送失败'
    };
  }
}

/**
 * 仅记录邮件日志（用于开发或没有邮件服务时）
 */
async function logEmailOnly(env: Env, config: EmailConfig): Promise<EmailResult> {
  console.log('📧 Email Notification (Log Mode):', {
    to: config.to,
    subject: config.subject,
    timestamp: new Date().toISOString()
  });
  
  // 保存到数据库的通知表（可选）
  try {
    const db = env.DB;
    await db.prepare(`
      INSERT INTO audit_logs (
        admin_id, action, target_type, target_id, 
        new_values, created_at
      ) VALUES (?, ?, ?, ?, ?, ?)
    `).bind(
      0, // 系统通知
      'email_notification',
      'email',
      Array.isArray(config.to) ? config.to.join(',') : config.to,
      JSON.stringify({
        subject: config.subject,
        preview: config.html?.substring(0, 200)
      }),
      new Date().toISOString()
    ).run();
  } catch (dbError) {
    console.error('Failed to save notification to database:', dbError);
  }
  
  return {
    success: true,
    messageId: `log_${Date.now()}`
  };
}

/**
 * 通过SendGrid发送邮件
 */
async function sendViaSendGrid(env: Env, config: EmailConfig): Promise<EmailResult> {
  if (!env.SENDGRID_API_KEY) {
    throw new Error('SendGrid API key not configured');
  }

  const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${env.SENDGRID_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      personalizations: [
        {
          to: Array.isArray(config.to) 
            ? config.to.map(email => ({ email }))
            : [{ email: config.to }],
          subject: config.subject
        }
      ],
      from: { email: config.from, name: env.SITE_NAME || '佛山彩途金属有限公司' },
      content: [
        {
          type: 'text/html',
          value: config.html
        },
        ...(config.text ? [{ type: 'text/plain', value: config.text }] : [])
      ]
    })
  });

  if (response.ok) {
    return {
      success: true,
      messageId: response.headers.get('X-Message-Id') || undefined
    };
  } else {
    const error = await response.text();
    throw new Error(`SendGrid error: ${error}`);
  }
}

/**
 * 通过Resend发送邮件
 */
async function sendViaResend(env: Env, config: EmailConfig): Promise<EmailResult> {
  if (!env.RESEND_API_KEY) {
    throw new Error('Resend API key not configured');
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: `${env.SITE_NAME || '佛山彩途金属'} <${config.from}>`,
      to: Array.isArray(config.to) ? config.to : [config.to],
      subject: config.subject,
      html: config.html,
      ...(config.text && { text: config.text })
    })
  });

  if (response.ok) {
    const result = await response.json();
    return {
      success: true,
      messageId: result.id
    };
  } else {
    const error = await response.text();
    throw new Error(`Resend error: ${error}`);
  }
}

/**
 * 通过Webhook发送邮件（备用方案）
 */
async function sendViaWebhook(env: Env, config: EmailConfig): Promise<EmailResult> {
  if (!env.MAIL_WEBHOOK_URL) {
    console.warn('No email service configured, email will not be sent');
    return {
      success: false,
      error: 'No email service configured'
    };
  }

  const response = await fetch(env.MAIL_WEBHOOK_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(env.MAIL_WEBHOOK_AUTH && { 'Authorization': env.MAIL_WEBHOOK_AUTH })
    },
    body: JSON.stringify(config)
  });

  if (response.ok) {
    return { success: true };
  } else {
    const error = await response.text();
    throw new Error(`Webhook error: ${error}`);
  }
}

/**
 * 使用模板发送邮件
 */
export async function sendEmailTemplate(
  env: Env,
  template: EmailTemplate,
  to: string | string[],
  data: TemplateData
): Promise<EmailResult> {
  const { subject, html, text } = await renderTemplate(template, data, env);
  
  return sendEmail(env, {
    from: env.FROM_EMAIL || 'noreply@caitumetal.com',
    to,
    subject,
    html,
    text
  });
}

/**
 * 渲染邮件模板
 */
async function renderTemplate(
  template: EmailTemplate,
  data: TemplateData,
  env: Env
): Promise<{ subject: string; html: string; text?: string }> {
  switch (template) {
    case 'new-article-submission':
      return {
        subject: `新投稿待审核：${data.title}`,
        html: renderNewArticleTemplate(data, env),
        text: `新文章投稿通知\n\n文章标题：${data.title}\n作者：${data.authorName} (${data.authorEmail})\n分类：${data.category}\n投稿时间：${new Date().toLocaleString('zh-CN')}\n\n请登录后台管理系统进行审核。`
      };

    case 'article-approved':
      return {
        subject: `您的投稿已通过审核：${data.title}`,
        html: renderApprovedTemplate(data, env),
        text: `您好 ${data.authorName}，\n\n恭喜！您投稿的文章"${data.title}"已通过审核，即将发布到我们的网站。\n\n感谢您的投稿！\n\n${env.SITE_NAME || '佛山彩途金属有限公司'}`
      };

    case 'article-rejected':
      return {
        subject: `投稿审核结果：${data.title}`,
        html: renderRejectedTemplate(data, env),
        text: `您好 ${data.authorName}，\n\n很遗憾，您投稿的文章"${data.title}"未能通过审核。\n\n审核意见：${data.reviewNotes || '文章内容不符合我们的发布标准'}\n\n欢迎您修改后重新投稿。\n\n${env.SITE_NAME || '佛山彩途金属有限公司'}`
      };

    case 'article-published':
      return {
        subject: `您的文章已发布：${data.title}`,
        html: renderPublishedTemplate(data, env),
        text: `您好 ${data.authorName}，\n\n您投稿的文章"${data.title}"已成功发布！\n\n文章链接：${env.FRONTEND_URL}/article/${data.slug}\n\n感谢您的贡献！\n\n${env.SITE_NAME || '佛山彩途金属有限公司'}`
      };

    case 'password-reset':
      return {
        subject: '密码重置请求',
        html: renderPasswordResetTemplate(data, env),
        text: `您好，\n\n您请求重置密码。请点击以下链接重置密码：\n${data.resetUrl}\n\n如果您没有请求重置密码，请忽略此邮件。\n\n${env.SITE_NAME || '佛山彩途金属有限公司'}`
      };

    case 'admin-login-alert':
      return {
        subject: '管理员登录提醒',
        html: renderLoginAlertTemplate(data, env),
        text: `管理员登录提醒\n\n用户：${data.username}\nIP地址：${data.ip}\n登录时间：${new Date().toLocaleString('zh-CN')}\n用户代理：${data.userAgent}\n\n如果这不是您的操作，请立即检查账户安全。`
      };

    default:
      throw new Error(`Unknown email template: ${template}`);
  }
}

/**
 * 新文章投稿模板
 */
function renderNewArticleTemplate(data: TemplateData, env: Env): string {
  return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>新投稿待审核</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }
    .content { padding: 30px; }
    .info-grid { display: grid; grid-template-columns: 120px 1fr; gap: 15px; margin: 20px 0; }
    .info-label { font-weight: bold; color: #555; }
    .info-value { color: #333; }
    .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 14px; }
    .button { display: inline-block; background: #667eea; color: white; text-decoration: none; padding: 12px 24px; border-radius: 6px; margin: 10px; }
    .excerpt { background: #f8f9fa; padding: 15px; border-left: 4px solid #667eea; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📄 新投稿待审核</h1>
      <p>有新的文章投稿需要您的审核</p>
    </div>
    <div class="content">
      <div class="info-grid">
        <div class="info-label">文章标题：</div>
        <div class="info-value"><strong>${data.title}</strong></div>
        
        <div class="info-label">作者姓名：</div>
        <div class="info-value">${data.authorName}</div>
        
        <div class="info-label">作者邮箱：</div>
        <div class="info-value">${data.authorEmail}</div>
        
        <div class="info-label">联系电话：</div>
        <div class="info-value">${data.authorPhone || '未提供'}</div>
        
        <div class="info-label">文章分类：</div>
        <div class="info-value">${data.category}</div>
        
        <div class="info-label">投稿时间：</div>
        <div class="info-value">${new Date().toLocaleString('zh-CN')}</div>
        
        <div class="info-label">关键词：</div>
        <div class="info-value">${data.keywords || '无'}</div>
      </div>
      
      ${data.excerpt ? `
      <div class="excerpt">
        <h4>文章摘要：</h4>
        <p>${data.excerpt}</p>
      </div>
      ` : ''}
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${env.FRONTEND_URL}/admin/articles?filter=pending" class="button">前往审核</a>
      </div>
    </div>
    <div class="footer">
      <p>${env.SITE_NAME || '佛山彩途金属有限公司'} - 内容管理系统</p>
      <p>此邮件由系统自动发送，请勿回复</p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * 文章通过审核模板
 */
function renderApprovedTemplate(data: TemplateData, env: Env): string {
  return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>投稿审核通过</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 30px; text-align: center; }
    .content { padding: 30px; line-height: 1.6; }
    .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎉 恭喜！投稿审核通过</h1>
    </div>
    <div class="content">
      <p>您好 <strong>${data.authorName}</strong>，</p>
      <p>恭喜您！您投稿的文章《<strong>${data.title}</strong>》已通过我们的审核，即将发布到我们的网站。</p>
      <p>我们对您高质量的内容表示感谢，这样的分享对我们的读者很有价值。</p>
      <p>文章发布后，我们会再次通知您，并提供文章链接。</p>
      <p>期待您更多的精彩投稿！</p>
      <p>此致<br>编辑团队</p>
    </div>
    <div class="footer">
      <p>${env.SITE_NAME || '佛山彩途金属有限公司'}</p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * 文章被拒绝模板
 */
function renderRejectedTemplate(data: TemplateData, env: Env): string {
  return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>投稿审核结果</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #dc3545 0%, #fd7e14 100%); color: white; padding: 30px; text-align: center; }
    .content { padding: 30px; line-height: 1.6; }
    .feedback { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 6px; margin: 20px 0; }
    .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📝 投稿审核结果</h1>
    </div>
    <div class="content">
      <p>您好 <strong>${data.authorName}</strong>，</p>
      <p>感谢您向我们投稿文章《<strong>${data.title}</strong>》。</p>
      <p>很遗憾，经过我们编辑团队的仔细审核，该文章暂时未能通过审核。</p>
      
      ${data.reviewNotes ? `
      <div class="feedback">
        <h4>审核意见：</h4>
        <p>${data.reviewNotes}</p>
      </div>
      ` : ''}
      
      <p>我们鼓励您根据审核意见对文章进行修改和完善，然后重新投稿。我们相信经过调整后，您的文章会更符合我们读者的需求。</p>
      <p>如有任何疑问，欢迎与我们联系。</p>
      <p>谢谢您的理解与支持！</p>
      <p>此致<br>编辑团队</p>
    </div>
    <div class="footer">
      <p>${env.SITE_NAME || '佛山彩途金属有限公司'}</p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * 文章已发布模板
 */
function renderPublishedTemplate(data: TemplateData, env: Env): string {
  return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>文章已发布</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #6f42c1 0%, #007bff 100%); color: white; padding: 30px; text-align: center; }
    .content { padding: 30px; line-height: 1.6; }
    .article-link { background: #e9ecef; padding: 15px; border-radius: 6px; text-align: center; margin: 20px 0; }
    .button { display: inline-block; background: #007bff; color: white; text-decoration: none; padding: 12px 24px; border-radius: 6px; margin: 10px 0; }
    .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🚀 您的文章已发布！</h1>
    </div>
    <div class="content">
      <p>您好 <strong>${data.authorName}</strong>，</p>
      <p>好消息！您投稿的文章《<strong>${data.title}</strong>》已成功发布到我们的网站！</p>
      
      <div class="article-link">
        <p><strong>文章链接：</strong></p>
        <a href="${env.FRONTEND_URL}/article/${data.slug}" class="button">查看文章</a>
      </div>
      
      <p>感谢您的精彩内容！您的分享将帮助更多的读者了解相关知识。</p>
      <p>我们欢迎您继续投稿，分享更多有价值的内容。</p>
      <p>再次感谢您的贡献！</p>
      <p>此致<br>编辑团队</p>
    </div>
    <div class="footer">
      <p>${env.SITE_NAME || '佛山彩途金属有限公司'}</p>
      <p>分享这篇文章，让更多人受益</p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * 密码重置模板
 */
function renderPasswordResetTemplate(data: TemplateData, env: Env): string {
  return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>密码重置请求</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #ffc107 0%, #fd7e14 100%); color: white; padding: 30px; text-align: center; }
    .content { padding: 30px; line-height: 1.6; }
    .button { display: inline-block; background: #ffc107; color: #212529; text-decoration: none; padding: 12px 24px; border-radius: 6px; margin: 20px 0; font-weight: bold; }
    .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 6px; margin: 20px 0; }
    .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🔒 密码重置请求</h1>
    </div>
    <div class="content">
      <p>您好，</p>
      <p>我们收到了您的密码重置请求。请点击下面的按钮来重置您的密码：</p>
      
      <div style="text-align: center;">
        <a href="${data.resetUrl}" class="button">重置密码</a>
      </div>
      
      <div class="warning">
        <p><strong>⚠️ 重要提醒：</strong></p>
        <ul>
          <li>此链接将在 <strong>${data.expiresIn || '1小时'}</strong> 后失效</li>
          <li>如果您没有请求重置密码，请忽略此邮件</li>
          <li>请勿将此链接分享给他人</li>
        </ul>
      </div>
      
      <p>如果按钮无法点击，请复制以下链接到浏览器地址栏：</p>
      <p style="word-break: break-all; color: #666;">${data.resetUrl}</p>
    </div>
    <div class="footer">
      <p>${env.SITE_NAME || '佛山彩途金属有限公司'} - 安全团队</p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * 管理员登录提醒模板
 */
function renderLoginAlertTemplate(data: TemplateData, env: Env): string {
  return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>管理员登录提醒</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #17a2b8 0%, #6f42c1 100%); color: white; padding: 30px; text-align: center; }
    .content { padding: 30px; }
    .info-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    .info-table td { padding: 10px; border-bottom: 1px solid #eee; }
    .info-table td:first-child { font-weight: bold; color: #555; width: 120px; }
    .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🔐 管理员登录提醒</h1>
    </div>
    <div class="content">
      <p>系统检测到管理员账户登录活动：</p>
      
      <table class="info-table">
        <tr>
          <td>用户名：</td>
          <td>${data.username}</td>
        </tr>
        <tr>
          <td>登录时间：</td>
          <td>${new Date().toLocaleString('zh-CN')}</td>
        </tr>
        <tr>
          <td>IP地址：</td>
          <td>${data.ip}</td>
        </tr>
        <tr>
          <td>地理位置：</td>
          <td>${data.location || '未知'}</td>
        </tr>
        <tr>
          <td>设备信息：</td>
          <td>${data.userAgent}</td>
        </tr>
      </table>
      
      <p>如果这不是您的操作，请立即：</p>
      <ul>
        <li>修改您的管理员密码</li>
        <li>检查账户安全设置</li>
        <li>联系系统管理员</li>
      </ul>
    </div>
    <div class="footer">
      <p>${env.SITE_NAME || '佛山彩途金属有限公司'} - 安全监控系统</p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * 批量发送邮件
 */
export async function sendBulkEmails(
  env: Env,
  emails: Array<{
    template: EmailTemplate;
    to: string;
    data: TemplateData;
  }>
): Promise<EmailResult[]> {
  const results: EmailResult[] = [];
  
  // 批量发送，但要控制并发数量避免触发限制
  const batchSize = 5;
  
  for (let i = 0; i < emails.length; i += batchSize) {
    const batch = emails.slice(i, i + batchSize);
    
    const batchResults = await Promise.all(
      batch.map(email => 
        sendEmailTemplate(env, email.template, email.to, email.data)
          .catch(error => ({
            success: false,
            error: error.message
          }))
      )
    );
    
    results.push(...batchResults);
    
    // 如果不是最后一批，等待一下避免触发速率限制
    if (i + batchSize < emails.length) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  
  return results;
}