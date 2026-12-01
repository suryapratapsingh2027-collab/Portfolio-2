import nodemailer from 'nodemailer';
import env from '../config/env.js';

let transporter;
function getTransporter() {
  if (!env.useSmtp) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: { user: env.smtp.user, pass: env.smtp.pass },
    });
  }
  return transporter;
}

const escape = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Sends a notification for a new contact message. Never throws: email is best-effort. */
export async function notifyNewMessage(msg, fallbackTo) {
  const t = getTransporter();
  const to = env.smtp.notifyTo || fallbackTo;
  if (!t || !to) return false;
  try {
    await t.sendMail({
      from: env.smtp.from || env.smtp.user,
      to,
      replyTo: msg.email,
      subject: `Portfolio message: ${msg.subject || 'New message'} — ${msg.name}`,
      text: `From: ${msg.name} <${msg.email}>\nSubject: ${msg.subject}\n\n${msg.message}`,
      html: `<p><strong>From:</strong> ${escape(msg.name)} &lt;${escape(msg.email)}&gt;</p>
             <p><strong>Subject:</strong> ${escape(msg.subject)}</p>
             <p style="white-space:pre-wrap">${escape(msg.message)}</p>`,
    });
    return true;
  } catch (err) {
    console.error('Contact notification email failed:', err.message);
    return false;
  }
}
