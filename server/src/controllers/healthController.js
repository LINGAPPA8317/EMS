import { getDatabaseStatus } from '../config/db.js';
import { env } from '../config/env.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * @desc    Check server and MongoDB connection health
 * @route   GET /api/health
 * @access  Public
 */
export const getHealthStatus = (req, res) => {
  const database = getDatabaseStatus();
  const isHealthy = database.state === 'connected';

  const healthPayload = {
    status: isHealthy ? 'healthy' : 'degraded',
    service: 'ems-backend-api',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    database,
  };

  return sendSuccess(res, {
    statusCode: isHealthy ? 200 : 503,
    message: isHealthy
      ? 'EMS backend and MongoDB are healthy'
      : 'EMS backend is running, but MongoDB is not connected',
    data: healthPayload,
  });
};
