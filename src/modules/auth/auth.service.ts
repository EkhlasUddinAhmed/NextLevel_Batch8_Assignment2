import bcrypt from 'bcryptjs';
import { pool } from '../../db';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import config from '../../app/config';
import type { TjwtPayload, TUser } from './auth.interface';
import AppError from '../../app/Errors/AppError';
import status from 'http-status';
import type { StringValue } from 'ms';

// CREATE A NEW USER INTO NEON_DB

const signUpANewUserIntoDB = async (payload: TUser) => {
  const { name, email, password: pass, role } = payload;

  const hashedPassword = await bcrypt.hash(
    pass as string,
    Number(config.BCRYPT_SALT_ROUND),
  );

  const result = await pool.query(
    `
      INSERT INTO users (name, email, password, role)
      VALUES ($1, $2, $3, COALESCE($4, 'attendee'))
      RETURNING *;
    `,
    [name, email, hashedPassword, role],
  );

  const { password, ...remaninFields } = result.rows[0];
  return remaninFields;
};

const userLoginIntoDB = async (payload: Partial<TUser>) => {
  const user = await pool.query(
    `
      SELECT * from Users
      WHERE email=$1
      `,
    [payload.email],
  );

  if (user.rowCount === 0) {
    throw new AppError(status.UNAUTHORIZED, 'Invalid Email...!!');
  }
  const userFound = user.rows[0];

  const isPasswordCorrect = await bcrypt.compare(
    payload.password as string,
    userFound.password,
  );
  if (!isPasswordCorrect) {
    throw new AppError(status.UNAUTHORIZED, 'Invalid Password...!!');
  }

  const jwtPayload = {
    id: userFound.id,
    name: userFound.name,
    email: userFound.email,
    role: userFound.role,
  };

  const accessToken = jwt.sign(
    jwtPayload as TjwtPayload,
    config.ACCESS_TOKEN_SECRET as string,
    { expiresIn: config.ACCESS_TOKEN_SECRET_EXPIRES_IN as StringValue },
  );

  const refreshToken = jwt.sign(
    jwtPayload as TjwtPayload,
    config.REFRESH_TOKEN_SECRET as string,
    { expiresIn: config.REFRESH_TOKEN_SECRET_EXPIRES_IN as StringValue },
  );

  const { password, created_at, updated_at, ...remaningFields } = userFound;

  return { remaningFields, accessToken, refreshToken };
};

const createNewAccessToken = async (payload: string) => {
  if (!payload) {
    throw new Error('Unauthorized Access...!!!');
  }

  const decoded = await jwt.verify(
    payload,
    config.REFRESH_TOKEN_SECRET as string,
  );

  const { email } = decoded as JwtPayload;
  const user = await pool.query(
    `
           SELECT * from Users
           WHERE email=$1
           `,
    [email],
  );

  if (user.rowCount === 0) {
    throw new Error('Forbidden Access ...!!');
  }
  const userFound = user.rows[0];
  if (userFound.is_deleted) {
    throw new Error('UnAuthorized Access......!!');
  }

  if (!userFound.is_active) {
    throw new Error('UnAuthorized Access......!!');
  }

  console.log('From Auth Sewrvice decoded is:>>>>>>>>', decoded);
};

export const AuthService = {
  signUpANewUserIntoDB,
  userLoginIntoDB,
  createNewAccessToken,
};
