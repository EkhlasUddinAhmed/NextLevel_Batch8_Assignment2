import status from 'http-status';
import jwt, { JwtPayload } from 'jsonwebtoken';
import config from '../../config';
import AppError from '../../Errors/AppError';
import { UserModel } from '../users/user.model';
import { TChangePassword, TLogIn } from './Auth.interface';
import {
  checkingUserExistDeletedBlocked,
  generateToken,
  makeAPasswordHashed,
  sendEmail,
  tokenCreationTimeSmallerThanPasswordChangingTime,
} from './Auth.utils';
import { StudentModel } from '../students/student.model';

const loginUserFromDB = async (payload: TLogIn) => {
  const { email, password } = payload;
  //1. CheckingUserExistDeletedBlocked at a Time
  const user = await checkingUserExistDeletedBlocked(email);

  //2. Checking Password Given is Correct Or Not

  const isPasswordCorrect = await UserModel.isPasswordGivenCorrect(
    password,
    user?.password,
  );

  if (!isPasswordCorrect) {
    throw new AppError(status.NOT_FOUND, `Wrong Password...!!!`);
  }

  // console.log('Finally Existing User is:', user);

  // Creating Access Token..................

  const loggedUser = {
    role: user?.role,
    name:user?.name,
    email: user?.email,
  };

  const accessToken = await generateToken(
    loggedUser,
    config.ACCESS_TOKEN_SECRET as string,
    config.ACCESS_TOKEN_SECRET_EXPIRES_IN as string,
  );

  // Creating  Refresh Token..................
  const refreshToken = await generateToken(
    loggedUser,
    config.REFRESH_TOKEN_SECRET as string,
    config.REFRESH_TOKEN_SECRET_EXPIRES_IN as string,
  );

  return {
    accessToken,
    refreshToken,
    userInfo: loggedUser,
    needsPasswordChange: user?.needsPasswordChange,
  };
};

const changePasswordInToDB = async (
  user: JwtPayload,
  payload: TChangePassword,
) => {
  const { oldPassword, newPassword } = payload;

  // Checking User is Exists ,Deleted , Blocked....or Not

  const isUserExists = await checkingUserExistDeletedBlocked(user?.email);

  // Check Old Password is Correct or Not......

  const isPasswordCorrect = await UserModel.isPasswordGivenCorrect(
    oldPassword,
    isUserExists?.password,
  );

  if (!isPasswordCorrect) {
    throw new AppError(status.NOT_FOUND, `Wrong Password...!!!`);
  }

  const hashedNewPassword = await makeAPasswordHashed(newPassword as string);
  const updatedUser = await UserModel.findOneAndUpdate(
    {
      role: isUserExists?.role,
      name: isUserExists?.name,
      email: isUserExists?.email,
    },
    {
      password: hashedNewPassword,
      needsPasswordChange: false,
      passwordChangedAt: new Date(),
    },
    {
      new: true,
      runValidators: true,
    },
  );

  return null;
};

const createAccessTokenByRefreshToken = async (Token: string) => {
  const decoded = jwt.verify(Token, config.REFRESH_TOKEN_SECRET as string);

  const { iat, role, email,name } = decoded as JwtPayload;
  const isUserExists = await checkingUserExistDeletedBlocked(email);
  // Checking Password Change Time......................!!!!!!
  const isPasswordChangingTimeGreater =
    await tokenCreationTimeSmallerThanPasswordChangingTime(
      iat as number,
      isUserExists?.passwordChangedAt as Date,
    );

  if (isUserExists?.passwordChangedAt && isPasswordChangingTimeGreater) {
    throw new AppError(status.UNAUTHORIZED, 'UnAuthorized Access...!!');
  }

  const loggedUser = {
    role,
    name,
    email,
  };

  const accessToken = await generateToken(
    loggedUser,
    config.ACCESS_TOKEN_SECRET as string,
    config.ACCESS_TOKEN_SECRET_EXPIRES_IN as string,
  );

  // Creating  Refresh Token..................
  const refreshToken = await generateToken(
    loggedUser,
    config.REFRESH_TOKEN_SECRET as string,
    config.REFRESH_TOKEN_SECRET_EXPIRES_IN as string,
  );

  return { accessToken, refreshToken };
};

const forgetPasswordFromDB = async (email: string) => {
  const isUserExists = await checkingUserExistDeletedBlocked(email);

  const loggedUser = {
    role: isUserExists?.role,
    name: isUserExists?.name,
    email: isUserExists?.email,
  };

  const resetPasswordToken = await generateToken(
    loggedUser,
    config.FORGET_PASSWORD_TOKEN_SECRET as string,
    config.FORGET_PASSWORD_TOKEN_SECRET_EXPIRES_IN,
  );

  const resetLink = `${config.REACT_UI_LINK}/reset-password?email=${isUserExists?.email}&token=${resetPasswordToken}`;

  console.log('From forgetPasswordFromDB: ResetLink is:', resetLink);

  await sendEmail(isUserExists?.email, resetLink);
};

const resetNewPasswordInDB = async (
  forgetPasswordToken: string,
  Email: string,
  newPassword: string,
) => {
  const decoded = jwt.verify(
    forgetPasswordToken,
    config.FORGET_PASSWORD_TOKEN_SECRET as string,
  );
  const { email } = decoded as JwtPayload;

  if (Email !== email) {
    throw new AppError(status.FORBIDDEN, 'Forbidden  Access...!!');
  }

  const isUserExists = await checkingUserExistDeletedBlocked(Email);
  const hashedNewPassword = await makeAPasswordHashed(newPassword);
  const userWithNewPassword = await UserModel.findOneAndUpdate(
    {
      email: isUserExists?.email,
    },
    {
      password: hashedNewPassword,
      needsPasswordChange: false,
      passwordChangedAt: new Date(),
    },
    {
      new: true,
      runValidators: true,
    },
  );
  return userWithNewPassword;
};

export const AuthService = {
  loginUserFromDB,
  changePasswordInToDB,
  createAccessTokenByRefreshToken,
  forgetPasswordFromDB,
  resetNewPasswordInDB,
};
