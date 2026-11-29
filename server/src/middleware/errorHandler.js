import { ZodError } from 'zod';
import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'Uploaded file exceeds the maximum allowed size limit.' });
  }

  const status = err.statusCode || err.status || 500;
  const message = status >= 500 && env.nodeEnv === 'production'
    ? 'An unexpected server error occurred.'
    : err.message || 'Internal server error';

  if (status >= 500) {
    console.error('[Server Error]', err);
  }

  res.status(status).json({
    error: message,
    ...(err.code ? { code: err.code } : {}),
  });
}
