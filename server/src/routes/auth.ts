import { Router } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../prisma';
import { env } from '../env';
import { asyncHandler } from '../asyncHandler';
import { sendVerificationEmail } from '../mailer';
import { requireAuth, type AuthRequest } from '../middleware/auth';

export const authRouter = Router();

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const VERIFICATION_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

function signToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: '7d' });
}

/** Create a fresh verification token for a user and email the link. */
async function issueVerification(userId: string, email: string): Promise<void> {
  const token = crypto.randomBytes(32).toString('hex');
  await prisma.verificationToken.create({
    data: { token, userId, expiresAt: new Date(Date.now() + VERIFICATION_TTL_MS) },
  });
  try {
    await sendVerificationEmail(email, token);
  } catch (err) {
    // Don't fail the request if mail delivery hiccups — the user can resend.
    console.error('[auth] failed to send verification email:', err);
  }
}

// POST /api/auth/register — create an unverified user and send a verification link.
authRouter.post(
  '/register',
  asyncHandler(async (req, res) => {
    const parsed = credentialsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0].message });
    }
    const { email, password } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { email, passwordHash } });
    await issueVerification(user.id, user.email);

    return res.status(201).json({
      message: 'Account created. Check your email for a verification link.',
    });
  }),
);

// POST /api/auth/login — verify credentials; reject until the email is verified.
authRouter.post(
  '/login',
  asyncHandler(async (req, res) => {
    const parsed = credentialsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!user.emailVerified) {
      return res.status(403).json({ error: 'Please verify your email before signing in.' });
    }

    return res.json({
      token: signToken(user.id),
      user: { id: user.id, email: user.email, createdAt: user.createdAt },
    });
  }),
);

// POST /api/auth/verify — consume a verification token, mark verified, log the user in.
authRouter.post(
  '/verify',
  asyncHandler(async (req, res) => {
    const parsed = z.object({ token: z.string().min(1) }).safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid verification link' });
    }

    const record = await prisma.verificationToken.findUnique({
      where: { token: parsed.data.token },
    });
    if (!record) {
      return res.status(400).json({ error: 'Invalid or already-used verification link.' });
    }
    if (record.expiresAt < new Date()) {
      await prisma.verificationToken.delete({ where: { id: record.id } });
      return res.status(400).json({ error: 'This verification link has expired. Request a new one.' });
    }

    const user = await prisma.user.update({
      where: { id: record.userId },
      data: { emailVerified: true },
      select: { id: true, email: true, createdAt: true },
    });
    // One verification consumes any outstanding tokens for that user.
    await prisma.verificationToken.deleteMany({ where: { userId: record.userId } });

    return res.json({ token: signToken(user.id), user });
  }),
);

// POST /api/auth/resend — re-issue a verification link (generic response either way).
authRouter.post(
  '/resend',
  asyncHandler(async (req, res) => {
    const generic = {
      message: 'If that account exists and is unverified, a new link has been sent.',
    };

    const parsed = z.object({ email: z.string().email() }).safeParse(req.body);
    if (!parsed.success) {
      return res.json(generic);
    }

    const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (user && !user.emailVerified) {
      await prisma.verificationToken.deleteMany({ where: { userId: user.id } });
      await issueVerification(user.id, user.email);
    }
    return res.json(generic);
  }),
);

// GET /api/auth/me — return the currently authenticated user.
authRouter.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { userId } = req as AuthRequest;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, createdAt: true },
    });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json({ user });
  }),
);
