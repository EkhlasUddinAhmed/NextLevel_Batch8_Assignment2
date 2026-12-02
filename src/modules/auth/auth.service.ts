import bcrypt from 'bcryptjs';
import { pool } from '../../db';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import config from '../../app/config';
import type { TjwtPayload, TUser } from './auth.interface';
import AppError from '../../app/Errors/AppError';
import status from 'http-status';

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
    role: userFound.role,
  };

  const accessToken = jwt.sign(
    jwtPayload as TjwtPayload,
    config.JWT_SECRET as string,
    { expiresIn: config.JWT_EXPIRES_IN as any },
  );

  const refreshToken = jwt.sign(
    jwtPayload as TjwtPayload,
    config.REFRESH_TOKEN_SECRET as string,
    { expiresIn: config.REFRESH_TOKEN_SECRET_EXPIRES_IN as any },
  );

  const { password, created_at, updated_at, ...remaningFields } = userFound;

  return { remaningFields, accessToken, refreshToken };
};

export const AuthService = {
  signUpANewUserIntoDB,
  userLoginIntoDB,
};
