import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import { env } from './env';
import { authRouter } from './routes/auth';
import { tasksRouter } from './routes/tasks';

const app = express();

app.use(cors({ origin: env.CLIENT_ORIGIN }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRouter);
app.use('/api/tasks', tasksRouter);

// Central error handler — receives anything passed to next(err).
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(env.PORT, () => {
  console.log(`TaskFlow API listening on http://localhost:${env.PORT}`);
});
