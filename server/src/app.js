import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import apiRoutes from './routes/index.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

const app = express();

// Security HTTP headers
app.use(helmet());

// Cross-Origin Resource Sharing configuration
const allowedOrigins = [env.clientUrl];
if (env.nodeEnv === 'development' && env.clientUrl.includes('localhost')) {
  allowedOrigins.push(env.clientUrl.replace('localhost', '127.0.0.1'));
}

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

// Parse incoming JSON, URL-encoded payloads, and cookies
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

// HTTP request logging in development
if (env.nodeEnv === 'development') {
  app.use(morgan('dev'));
}

// Root informational endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Employee Management System (EMS) API is running',
    healthEndpoint: '/api/health',
  });
});

// Mount REST API routes under /api
app.use('/api', apiRoutes);

// Handle unmatched routes and centralized errors
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
