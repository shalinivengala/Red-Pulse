import nodemailer from 'nodemailer';

const createTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return null;
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: false,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
};

export const sendEmail = async ({ to, subject, html }) => {
  const transporter = createTransporter();
  if (!transporter) {
    console.log(`[Email Mock] To: ${to} | Subject: ${subject}`);
    return { success: true, mock: true };
  }

  try {
    await transporter.sendMail({
      from: `"Blood Donation Finder" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    return { success: true };
  } catch (error) {
    console.error(`[Email Error] Failed to send email to ${to}:`, error.message);
    return { success: false, error: error.message };
  }
};

export const verificationEmailHTML = (name, url) => `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
    <h2 style="color:#dc2626">Blood Donation & Emergency Finder</h2>
    <p>Hi ${name},</p>
    <p>Please verify your email by clicking the button below:</p>
    <a href="${url}" style="display:inline-block;padding:12px 24px;background:#dc2626;color:white;text-decoration:none;border-radius:6px">Verify Email</a>
    <p>Or copy this link: ${url}</p>
  </div>`;

export const resetPasswordEmailHTML = (name, url) => `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
    <h2 style="color:#dc2626">Password Reset</h2>
    <p>Hi ${name},</p>
    <p>Click below to reset your password (valid for 10 minutes):</p>
    <a href="${url}" style="display:inline-block;padding:12px 24px;background:#dc2626;color:white;text-decoration:none;border-radius:6px">Reset Password</a>
  </div>`;

export const emergencyEmailHTML = (title, message) => `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border-left:4px solid #dc2626;padding-left:16px">
    <h2 style="color:#dc2626">🚨 Emergency Alert</h2>
    <h3>${title}</h3>
    <p>${message}</p>
  </div>`;
