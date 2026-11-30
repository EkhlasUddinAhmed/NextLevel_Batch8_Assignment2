import type { USER_ROLE } from './auth.constant';

export type TUSER_ROLE = keyof typeof USER_ROLE;

export type TjwtPayload = {
  id: number;
  name: string;
  email: string;
  role: string;
};

export type TUser = {
  name: string;
  email: string;
  password: string;
  role: TUSER_ROLE;
};
