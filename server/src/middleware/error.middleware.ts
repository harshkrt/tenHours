import { Request, Response, NextFunction } from 'express';

// Handles requests for routes that don't exist
export const notFound = (req: Request, res: Response, next: NextFunction) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error); // Pass the error to the next error-handling middleware
};

// A centralized error handler
export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  // Sometimes errors have a status code, if not, default to 500
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode);
  
  const message = err?.message || err?.error?.description || 'Internal Server Error';

  res.json({
    message,
    // Provide stack trace only in development environment for security reasons
    stack: process.env.NODE_ENV === 'production' ? '🥞' : (err?.stack || null),
  });
};