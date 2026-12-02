import type { NextFunction, Request, Response } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import config from '../../app/config';
import { pool } from '../../db';
import type { TUSER_ROLE } from './auth.interface';
import AppError from '../../app/Errors/AppError';
import status from 'http-status';
export const auth = (...userRoll: TUSER_ROLE[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    const isAccesToken = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : authHeader?.trim();

    if (!isAccesToken) {
      throw new AppError(status.UNAUTHORIZED, 'Missing token');
    }

    const decoded = await jwt.verify(
      isAccesToken as string,
      config.JWT_SECRET as string,
    );

    const { id } = decoded as JwtPayload;
    const user = await pool.query(
      `
         SELECT role from Users
         WHERE id=$1
         `,
      [id],
    );

    if (user.rowCount === 0) {
      throw new AppError(status.NOT_FOUND, 'UnAuthorized Access ...!!');
    }

    req.user = decoded as JwtPayload;

    if (userRoll.length > 0 && !userRoll.includes(user.rows[0].role)) {
      throw new AppError(status.FORBIDDEN, 'Forbidden Access ...!!');
    }

    next();
  };
};
