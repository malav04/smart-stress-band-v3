import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '15mb' }));

// Runtime Admin Gmail config (can be updated live from Admin Panel or via .env)
let gmailConfig = {
  adminEmail: process.env.ADMIN_GMAIL || 'malavlaxmikant09@gmail.com',
  appPassword: process.env.ADMIN_GMAIL_APP_PASSWORD || '',
};

const emailLogs = [];

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    configured: Boolean(gmailConfig.adminEmail && gmailConfig.appPassword),
    adminEmail: gmailConfig.adminEmail,
  });
});

app.get('/api/gmail-config', (req, res) => {
  res.json({
    adminEmail: gmailConfig.adminEmail,
    hasPassword: Boolean(gmailConfig.appPassword),
    logs: emailLogs.slice(0, 30),
  });
});

app.post('/api/gmail-config', (req, res) => {
  const { adminEmail, appPassword } = req.body || {};
  if (adminEmail && adminEmail.trim()) {
    gmailConfig.adminEmail = adminEmail.trim();
  }
  if (typeof appPassword === 'string' && appPassword.trim()) {
    gmailConfig.appPassword = appPassword.replace(/\s+/g, '');
  }
  res.json({
    ok: true,
    adminEmail: gmailConfig.adminEmail,
    hasPassword: Boolean(gmailConfig.appPassword),
    message: 'Admin Gmail SMTP configuration updated successfully.',
  });
});

/**
 * Sends a user's personal PDF report strictly to THAT user's registered Gmail only.
 */
app.post('/api/send-report', async (req, res) => {
  const { userName, userEmail, reportType, fileName, pdfBase64, summary } = req.body || {};

  if (!userEmail || !userEmail.includes('@')) {
    return res.status(400).json({
      ok: false,
      error: 'Valid user Gmail address is required to send personal report.',
    });
  }

  const timestamp = new Date().toLocaleString();

  if (!gmailConfig.adminEmail || !gmailConfig.appPassword) {
    const logEntry = {
      id: Date.now(),
      userName,
      toEmail: userEmail,
      fromEmail: gmailConfig.adminEmail || 'Not Configured',
      reportType,
      fileName,
      status: 'Skipped (Set Gmail App Password in Admin Panel)',
      time: timestamp,
    };
    emailLogs.unshift(logEntry);
    return res.status(200).json({
      ok: false,
      needsConfig: true,
      message: 'Admin Gmail App Password not set yet. Open Admin Panel -> Gmail Setup to enable live sending.',
      log: logEntry,
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailConfig.adminEmail,
        pass: gmailConfig.appPassword,
      },
    });

    // Extract pure base64 from data URI if present
    const cleanBase64 = pdfBase64.includes(',') ? pdfBase64.split(',')[1] : pdfBase64;

    const mailOptions = {
      from: `"PulseMind Smart Band" <${gmailConfig.adminEmail}>`,
      to: userEmail, // Strictly sent ONLY to this individual user's Gmail
      subject: `[PulseMind Band] ${reportType} for ${userName} — Stress Score ${summary?.score ?? '-'}/100`,
      text: [
        `Hello ${userName},`,
        ``,
        `Your personal PulseMind Smart Band ${reportType} is attached as a detailed PDF (with charts & full physiological explanation).`,
        ``,
        `--- Quick Summary ---`,
        `Stress Score     : ${summary?.score ?? '-'} / 100`,
        `Status           : ${summary?.level ?? '-'}`,
        `Depression Risk  : ${summary?.depressionRisk ?? '-'}`,
        `Heart Rate       : ${summary?.heartRate ?? '-'} BPM`,
        `HRV              : ${summary?.hrv ?? '-'} ms`,
        `Skin Conductance : ${summary?.skinConductance ?? '-'} uS`,
        `Sleep Duration   : ${summary?.sleepHours ?? '-'} hrs`,
        ``,
        `Wellness Advice: ${summary?.recommendation ?? ''}`,
        ``,
        `Privacy Note: This confidential report was sent exclusively to your registered Gmail (${userEmail}).`,
        `— PulseMind Automated Monitoring System`,
      ].join('\n'),
      attachments: [
        {
          filename: fileName || 'PulseMind_Report.pdf',
          content: Buffer.from(cleanBase64, 'base64'),
          contentType: 'application/pdf',
        },
      ],
    };

    await transporter.sendMail(mailOptions);

    const logEntry = {
      id: Date.now(),
      userName,
      toEmail: userEmail,
      fromEmail: gmailConfig.adminEmail,
      reportType,
      fileName,
      status: 'Sent Successfully',
      time: timestamp,
    };
    emailLogs.unshift(logEntry);

    return res.json({
      ok: true,
      message: `PDF report sent from ${gmailConfig.adminEmail} strictly to ${userEmail}`,
      log: logEntry,
    });
  } catch (err) {
    const logEntry = {
      id: Date.now(),
      userName,
      toEmail: userEmail,
      fromEmail: gmailConfig.adminEmail,
      reportType,
      fileName,
      status: `Failed: ${err.message}`,
      time: timestamp,
    };
    emailLogs.unshift(logEntry);

    return res.status(500).json({
      ok: false,
      error: err.message,
      log: logEntry,
    });
  }
});

app.listen(PORT, () => {
  console.log(`PulseMind Gmail & API Server running at http://localhost:${PORT}`);
});
