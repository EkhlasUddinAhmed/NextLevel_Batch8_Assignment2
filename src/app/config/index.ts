import dotenv from 'dotenv';

import path from 'path';
dotenv.config({ path: path.join(process.cwd(), '.env') });

export default {
  NODE_ENV: process.env.NODE_ENV,
  PORT: process.env.PORT,
  DB_CONNECTION_URL: process.env.DB_CONNECTION_URL,
  BCRYPT_SALT_ROUND: process.env.BCRYPT_SALT_ROUND,

  ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET,
  ACCESS_TOKEN_SECRET_EXPIRES_IN: process.env.ACCESS_TOKEN_SECRET_EXPIRES_IN,
  REFRESH_TOKEN_SECRET_EXPIRES_IN: process.env.REFRESH_TOKEN_SECRET_EXPIRES_IN,

  FRONT_UI_LINK: process.env.FRONT_UI_LINK,
};
