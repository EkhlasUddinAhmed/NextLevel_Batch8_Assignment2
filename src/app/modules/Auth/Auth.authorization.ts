import { NextFunction, Request, Response } from 'express';
import catchAsync from '../../utils/catchAsync';
import AppError from '../../Errors/AppError';
import status from 'http-status';
import jwt, { JwtPayload } from 'jsonwebtoken';
import config from '../../config';
import { TUSER_ROLE } from './Auth.interface';
import {
  checkingUserExistDeletedBlocked,
  tokenCreationTimeSmallerThanPasswordChangingTime,
} from './Auth.utils';

const auth = (...userRequested: TUSER_ROLE[]) => {
  return catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const accessToken = req.headers.authorization;

    // Check Where Access Token is Sent Or Not..........!!!!
    if (!accessToken) {
      throw new AppError(status.FORBIDDEN, 'Forbidden Access...!!!');
    }

    const decoded = jwt.verify(
      accessToken,
      config.ACCESS_TOKEN_SECRET as string,
    );

    const { email, role, iat } = decoded as JwtPayload;

    const isUserExists = await checkingUserExistDeletedBlocked(email);
    const isPasswordChangingTimeGreater =
      await tokenCreationTimeSmallerThanPasswordChangingTime(
        iat as number,
        isUserExists?.passwordChangedAt as Date,
      );

    if (isUserExists?.passwordChangedAt && isPasswordChangingTimeGreater) {
      throw new AppError(
        status.UNAUTHORIZED,
        'UnAuthorized access for changing password..!!Please Log in Again with new password..!!',
      );
    }

    if (userRequested && !userRequested.includes(role)) {
      throw new AppError(status.UNAUTHORIZED, 'Unauthorized Access....!!!');
    }

    // console.log('From Authorization:', { decoded });

    req.user = decoded as JwtPayload;
    next();
  });
};

export default auth;
