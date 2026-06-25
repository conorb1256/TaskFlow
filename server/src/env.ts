import 'dotenv/config';

if (!process.env.JWT_SECRET) {
  console.warn(
    '[env] JWT_SECRET is not set — using an insecure dev default. ' +
      'Set it in server/.env before deploying.',
  );
}

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  JWT_SECRET: process.env.JWT_SECRET ?? 'dev-secret-change-me',
  PORT: Number(process.env.PORT ?? 4000),
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',

  // Email delivery. If SMTP_HOST is unset, verification links are logged to the
  // server console instead of being emailed (handy for local dev).
  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_PORT: Number(process.env.SMTP_PORT ?? 587),
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASS: process.env.SMTP_PASS,
  MAIL_FROM: process.env.MAIL_FROM ?? '"TaskFlow" <no-reply@taskflow.dev>',
};
