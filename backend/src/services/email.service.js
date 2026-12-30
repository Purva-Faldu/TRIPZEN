'use strict';

const nodemailer = require('nodemailer');
const env = require('../config/env');
const logger = require('../config/logger');

let transporter = null;

function getTransporter() {
  if (!env.smtpHost || !env.smtpUser) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpSecure,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass,
      },
    });
  }
  return transporter;
}

async function sendPasswordResetEmail(email, resetLink) {
  const mailer = getTransporter();
  if (!mailer) {
    logger.info('SMTP not configured — password reset link generated (dev mode)', {
      email,
      resetLink: env.isProd ? '[redacted in prod]' : resetLink,
    });
    return { delivered: false, mode: 'log' };
  }

  await mailer.sendMail({
    from: env.emailFrom,
    to: email,
    subject: 'YatraSetu – Reset Your Password',
    text: `You requested a password reset for your YatraSetu account.\n\nReset link (valid for 1 hour): ${resetLink}\n\nIf you did not request this, you can safely ignore this email.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#17212B;">
        <h2 style="color:#087F5B;">YatraSetu Password Reset</h2>
        <p>You requested to reset your YatraSetu password. Click the button below within 1 hour:</p>
        <p style="margin:24px 0;"><a href="${resetLink}" style="background:#087F5B;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:600;">Reset Password</a></p>
        <p style="font-size:13px;color:#64748B;">If you didn't request this, you can safely ignore this email.</p>
      </div>
    `,
  });
  return { delivered: true, mode: 'smtp' };
}

module.exports = { sendPasswordResetEmail };
