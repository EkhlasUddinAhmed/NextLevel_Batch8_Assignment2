import type { NextFunction, Request, Response } from 'express';
import { AuthService } from './auth.service';
import catchAsync from '../../app/utils/catchAsync';
import sendResponse from '../../app/utils/sendResponse';
import status from 'http-status';

const signUpANewUser = catchAsync(async (req, res, next) => {
  const result = await AuthService.signUpANewUserIntoDB(req.body);

  sendResponse(res, {
    statusCode: status.CREATED,
    success: true,
    message: 'User registered successfully',
    data: result,
  });
});

const userLogin = catchAsync(async (req, res, next) => {
  const result = await AuthService.userLoginIntoDB(req.body);
  const { remaningFields, accessToken, refreshToken } = result;

  res.cookie('refreshToken', refreshToken, {
    secure: false,
    httpOnly: true,
    sameSite: 'none',
    maxAge: 1000 * 60 * 60 * 24 * 365,
    // path: '/',
    // domain: 'localhost',
  });

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: { token: accessToken, user: remaningFields },
  });

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Login successful',
    data: result,
  });
});

const createNewToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await AuthService.createNewAccessToken(
      req.cookies.refreshToken,
    );
    res.status(200).json({
      success: true,
      message: 'New AccessToken is Created Successfully',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const AuthController = {
  signUpANewUser,
  userLogin,
  createNewToken,
};
