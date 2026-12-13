import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';

import { env } from './config/env.js';
import { getDbHealth } from './config/db.js';
import { swaggerSpec } from './config/swagger.js';
import { sanitizeMongo } from './middleware/sanitize.js';
import { authenticate } from './middleware/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import schoolRoutes from './routes/schoolRoutes.js';
import institutionRoutes from './routes/institutionRoutes.js';
import clubRoutes from './routes/clubRoutes.js';
import requestRoutes from './routes/requestRoutes.js';
import offeringRoutes from './routes/offeringRoutes.js';
import proposalRoutes from './routes/proposalRoutes.js';
import negotiationRoutes from './routes/negotiationRoutes.js';
import permissionRoutes from './routes/permissionRoutes.js';
import sessionRoutes from './routes/sessionRoutes.js';
import executionRoutes from './routes/executionRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import oversightRoutes from './routes/oversightRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  const allowedOrigins = env.clientUrl
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
    })
  );

  if (env.nodeEnv !== 'test') {
    app.use(morgan('short'));
  }

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: env.nodeEnv === 'test' ? 10000 : 500,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api', limiter);

  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(sanitizeMongo);

  app.get('/health', (_req, res) => {
    const db = getDbHealth();
    const statusCode = db.healthy ? 200 : 503;
    res.status(statusCode).json({
      success: db.healthy,
      service: 'sb-backend',
      timestamp: new Date().toISOString(),
      database: db,
    });
  });

  app.get('/api/v1/health', (_req, res) => {
    const db = getDbHealth();
    const statusCode = db.healthy ? 200 : 503;
    res.status(statusCode).json({
      success: db.healthy,
      service: 'sb-backend',
      timestamp: new Date().toISOString(),
      database: db,
    });
  });

  app.use('/api/v1/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  // Protected static uploads
  app.use('/uploads', authenticate, express.static(path.resolve('uploads')));

  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/schools', schoolRoutes);
  app.use('/api/v1/institutions', institutionRoutes);
  app.use('/api/v1/clubs', clubRoutes);
  app.use('/api/v1/requests', requestRoutes);
  app.use('/api/v1/offerings', offeringRoutes);
  app.use('/api/v1/proposals', proposalRoutes);
  app.use('/api/v1/negotiations', negotiationRoutes);
  app.use('/api/v1/permissions', permissionRoutes);
  app.use('/api/v1/sessions', sessionRoutes);
  app.use('/api/v1/execution', executionRoutes);
  app.use('/api/v1/notifications', notificationRoutes);
  app.use('/api/v1/oversight', oversightRoutes);
  app.use('/api/v1/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
