import express from 'express';
import workoutsRouter from './routes/workouts.routes.js';
import statsRouter from './routes/stats.routes.js'
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import { logger } from './middleware/logger.js';

const app = express();
app.use(logger);
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/workouts', workoutsRouter);
app.use('/api/stats', statsRouter);

app.use(notFound);
app.use(errorHandler);

export default app;