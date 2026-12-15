import express from 'express';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();

const TARGET_RECIPIENT = 'pinniboinajagadeesh76@gmail.com';

const buildMailtoUrl = (name, email, category, message) => {
  const subject = `SparkoMind Inquiry [${category || 'General'}] from ${name || 'User'}`;
  const body = `Name: ${name || ''}\nEmail: ${email || ''}\nCategory: ${category || 'General'}\n\nMessage:\n${message || ''}`;
  return `mailto:${TARGET_RECIPIENT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

/**
 * Handle contact inquiry form submission
 * POST /api/contact & POST /api/v1/contact
 */
router.post('/', async (req, res) => {
  const startTime = Date.now();
  const { name, email, category, message } = req.body || {};

  if (!name || !email || !message) {
    return res.status(400).json({
      status: 'error',
      message: 'Name, email, and message are required fields.'
    });
  }

  const cleanName = String(name).trim();
  const cleanEmail = String(email).trim();
  const cleanCategory = String(category || 'General Inquiry').trim();
  const cleanMessage = String(message).trim();

  const mailtoUrl = buildMailtoUrl(cleanName, cleanEmail, cleanCategory, cleanMessage);

  const smtpUser = process.env.SMTP_USER || process.env.EMAIL_USER;
  const smtpPass = process.env.SMTP_APP_PASSWORD || process.env.EMAIL_APP_PASSWORD || process.env.EMAIL_PASS;

  // Immediate fallback response if SMTP is not configured
  if (
    !smtpUser ||
    !smtpPass ||
    smtpPass.includes('your_16_char') ||
    smtpPass === 'placeholder' ||
    smtpPass.length < 8
  ) {
    return res.status(200).json({
      status: 'fallback_required',
      message: 'SMTP configuration pending. Fallback compose provided.',
      mailtoUrl,
      elapsedMs: Date.now() - startTime
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: smtpUser,
        pass: smtpPass
      },
      tls: {
        rejectUnauthorized: false
      },
      connectionTimeout: 2500,
      greetingTimeout: 2000,
      socketTimeout: 3000
    });

    const mailSubject = `SparkoMind Inquiry [${cleanCategory}] from ${cleanName}`;
    const receivedDate = new Date().toLocaleString('en-US', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'full',
      timeStyle: 'medium'
    });

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 32px 16px; background-color: #0F172A; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
        <div style="max-width: 600px; margin: 0 auto; background: #1E293B; border-radius: 18px; border: 1.5px solid rgba(148, 163, 184, 0.2); padding: 36px 32px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5); color: #F8FAFC;">
          
          <div style="text-align: center; margin-bottom: 28px; border-bottom: 1px solid rgba(148, 163, 184, 0.2); padding-bottom: 20px;">
            <h1 style="margin: 0; font-size: 26px; font-weight: 800; color: #38BDF8; letter-spacing: -0.5px;">
              🧠 SparkoMind Platform Inquiry
            </h1>
            <p style="margin: 6px 0 0 0; font-size: 13.5px; color: #94A3B8;">
              New message submitted via Home Page Contact Form
            </p>
          </div>

          <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 14px;">
            <tr>
              <td style="padding: 10px 12px; background: rgba(15, 23, 42, 0.6); color: #94A3B8; font-weight: 700; width: 30%; border-radius: 8px 0 0 0;">Sender Name</td>
              <td style="padding: 10px 12px; background: rgba(15, 23, 42, 0.6); color: #FFFFFF; font-weight: 800; border-radius: 0 8px 0 0;">${cleanName}</td>
            </tr>
            <tr>
              <td style="padding: 10px 12px; background: rgba(15, 23, 42, 0.4); color: #94A3B8; font-weight: 700;">Sender Email</td>
              <td style="padding: 10px 12px; background: rgba(15, 23, 42, 0.4); color: #38BDF8;"><a href="mailto:${cleanEmail}" style="color: #38BDF8; text-decoration: none;">${cleanEmail}</a></td>
            </tr>
            <tr>
              <td style="padding: 10px 12px; background: rgba(15, 23, 42, 0.6); color: #94A3B8; font-weight: 700;">Category</td>
              <td style="padding: 10px 12px; background: rgba(15, 23, 42, 0.6); color: #F59E0B; font-weight: 700;">${cleanCategory}</td>
            </tr>
            <tr>
              <td style="padding: 10px 12px; background: rgba(15, 23, 42, 0.4); color: #94A3B8; font-weight: 700; border-radius: 0 0 0 8px;">Received At</td>
              <td style="padding: 10px 12px; background: rgba(15, 23, 42, 0.4); color: #CBD5E1; border-radius: 0 0 8px 0;">${receivedDate} IST</td>
            </tr>
          </table>

          <div style="margin-bottom: 28px;">
            <h3 style="margin: 0 0 10px 0; font-size: 14px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #94A3B8;">
              Inquiry Message:
            </h3>
            <div style="background: rgba(15, 23, 42, 0.85); border-left: 4px solid #38BDF8; border-radius: 0 10px 10px 0; padding: 18px 20px; font-size: 15px; line-height: 1.6; color: #F1F5F9; white-space: pre-wrap;">${cleanMessage}</div>
          </div>

          <div style="text-align: center; margin-top: 32px; padding-top: 24px; border-top: 1px solid rgba(148, 163, 184, 0.2);">
            <a href="mailto:${cleanEmail}?subject=${encodeURIComponent('Re: ' + mailSubject)}" style="display: inline-block; background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%); color: #FFFFFF; text-decoration: none; font-weight: 800; font-size: 14px; padding: 12px 28px; border-radius: 9999px; box-shadow: 0 4px 14px rgba(99, 102, 241, 0.4);">
              Reply Directly to ${cleanName}
            </a>
          </div>

          <div style="text-align: center; margin-top: 24px; font-size: 12px; color: #64748B;">
            SparkoMind Cognitive Platform • Automated Dispatch Engine
          </div>

        </div>
      </body>
      </html>
    `;

    const plainTextContent = `
SparkoMind Platform Inquiry
---------------------------
Sender: ${cleanName} (${cleanEmail})
Category: ${cleanCategory}
Received: ${receivedDate} IST

Message:
${cleanMessage}

Reply directly to: ${cleanEmail}
    `.trim();

    await transporter.sendMail({
      from: `"SparkoMind Inquiry" <${smtpUser}>`,
      to: TARGET_RECIPIENT,
      replyTo: cleanEmail,
      subject: mailSubject,
      text: plainTextContent,
      html: htmlContent
    });

    return res.status(200).json({
      status: 'sent',
      message: `Inquiry successfully delivered to ${TARGET_RECIPIENT}`,
      elapsedMs: Date.now() - startTime
    });
  } catch (err) {
    console.warn('[contact] SMTP dispatch failed, using mailto fallback:', err.message);
    return res.status(200).json({
      status: 'fallback_required',
      message: 'SMTP dispatch fallback initiated.',
      reason: err.message,
      mailtoUrl,
      elapsedMs: Date.now() - startTime
    });
  }
});

export default router;
