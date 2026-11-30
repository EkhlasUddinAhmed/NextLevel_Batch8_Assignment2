import type { NextFunction, Request, Response } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import config from '../../app/config';
import { pool } from '../../db';
import type { TUSER_ROLE } from './auth.interface';
import AppError from '../../app/Errors/AppError';
import status from 'http-status';
export const auth = (...userRoll: TUSER_ROLE[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const isAccesToken = req.headers.authorization;

    if (!isAccesToken) {
      throw new AppError(status.UNAUTHORIZED, 'missing token');
    }

    const decoded = await jwt.verify(
      isAccesToken,
      config.ACCESS_TOKEN_SECRET as string,
    );

    const { id, name, email, role } = decoded as JwtPayload;
    const user = await pool.query(
      `
         SELECT * from Users
         WHERE email=$1
         `,
      [email],
    );

    if (user.rowCount === 0) {
      throw new AppError(status.NOT_FOUND, 'UnAuthorized Access ...!!');
    }
    const userFound = user.rows[0];

    console.log('Decoded Access Token:', { decoded, userFound });

    req.user = decoded as JwtPayload;

    if (userRoll.length > 0 && !userRoll.includes(user.rows[0].role)) {
      throw new AppError(status.FORBIDDEN, 'Forbidden Access ...!!');
    }

    next();
  };
};

/*
DEcoded Value: {
  id: 7,
  name: 'Bahar Uddin Ahmed',
  email: 'bahar@gmail.com',
  role: 'attendee',
  iat: 1795908300,
  exp: 1796513100
}
*/
