import nodemailer, { type Transporter } from 'nodemailer';
import { env } from './env';

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    });
  }
  return transporter;
}

/**
 * Sends (or, in dev without SMTP configured, logs) an email verification link.
 * Swapping in a real provider is just a matter of setting the SMTP_* env vars.
 */
export async function sendVerificationEmail(to: string, token: string): Promise<void> {
  const link = `${env.CLIENT_ORIGIN}/verify?token=${token}`;

  // In dev, always surface the link so you can verify without a mail server.
  if (env.NODE_ENV !== 'production') {
    console.log(`\n[mailer] Verification link for ${to}:\n  ${link}\n`);
  }

  // No SMTP configured: the console log above is the delivery mechanism.
  if (!env.SMTP_HOST) return;

  await getTransporter().sendMail({
    from: env.MAIL_FROM,
    to,
    subject: 'Verify your TaskFlow email',
    text: `Welcome to TaskFlow! Verify your email address:\n${link}`,
    html: `<p>Welcome to TaskFlow!</p><p><a href="${link}">Verify your email address</a></p>`,
  });
}
