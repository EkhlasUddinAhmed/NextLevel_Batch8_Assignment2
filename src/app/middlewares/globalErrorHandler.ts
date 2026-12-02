import { ZodError } from 'zod';
import jwt from 'jsonwebtoken';
import type { NextFunction, Request, Response } from 'express';
import type { TErrorSources } from '../interface/error';
import AppError from '../Errors/AppError';

const globalErrorHandler = (
  error: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.log('Error From:', error);
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Something Went Wrong......!!!';
  let errorSources: TErrorSources[] = [];

  if (error.code === '23505') {
    statusCode = 409;
    message = 'Email already registered';
  }
  if (error.code === '23514' || error.code === '23502') {
    statusCode = 400;
    message = 'Validation Failure';
  }

  if (error instanceof ZodError) {
    errorSources = error.issues.map((issue) => {
      return {
        path: issue.path[issue.path.length - 1],
        message: issue.message,
      };
    }) as TErrorSources[];

    console.log('Error Sources are:', errorSources);

    statusCode = 400;
    message = 'Validation Failure ';
    errorSources = errorSources;
  }

  if (error instanceof AppError) {
    statusCode = error?.statusCode;
    message = error?.message;
  }

  if (error instanceof jwt.TokenExpiredError) {
    statusCode = 401;
    message = 'Token has expired';
  }

  if (error instanceof jwt.JsonWebTokenError) {
    statusCode = 401;
    message = 'Invalid or malformed token';
  }

  res.status(statusCode).json({
    success: false,
    message,
    errorSources,
  });
};

export default globalErrorHandler;
