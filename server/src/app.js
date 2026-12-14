
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

// Routes
import healthRoutes from './routes/health.routes.js';
import authRoutes from './routes/auth.routes.js';
import clientRoutes from './routes/client.routes.js';
import projectRoutes from './routes/project.routes.js';
import taskRoutes from './routes/task.routes.js';
import searchRoutes from './routes/search.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import userRoutes from './routes/user.routes.js';

// Middleware
import { authenticate } from './middleware/auth.middleware.js';
import { notFound } from './middleware/notFound.middleware.js';
import { errorHandler } from './middleware/error.middleware.js';
import { authorizeRoles } from './middleware/role.middleware.js';

const app = express();

// ==========================================
// GLOBAL MIDDLEWARE
// ==========================================

const allowedOrigins = (
  process.env.FRONTEND_URL || 'http://localhost:5173'
)
  .split(',')
  .map((origin) => origin.trim());

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`Origin ${origin} is not allowed by CORS`));
  },
  credentials: true,
}));
app.use(express.json());

app.use(cookieParser());

// ==========================================
// PUBLIC API ROUTES
// ==========================================

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);

// ==========================================
// PROTECTED API ROUTES
// ==========================================

app.use('/api/clients', authenticate, clientRoutes);
app.use('/api/projects', authenticate, projectRoutes);
app.use('/api/tasks', authenticate, taskRoutes);
app.use('/api/search', authenticate, searchRoutes);
app.use('/api/notifications', authenticate, notificationRoutes);
app.use('/api/analytics', authenticate, analyticsRoutes);
app.use(
  '/api/users',
  authenticate,
  authorizeRoles('admin'),
  userRoutes
);

// ==========================================
// ERROR HANDLING
// ==========================================

app.use(notFound);
app.use(errorHandler);

export default app;
