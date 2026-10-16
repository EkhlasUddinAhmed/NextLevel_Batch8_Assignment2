import { Model } from 'mongoose';

export type TUser = {
  password: string;
  needsPasswordChange: boolean;
  passwordChangedAt?: Date;
  name:string;
  email: string;
  role: 'superAdmin' | 'admin' | 'student';
  status: 'is-Active' | 'blocked';
  isDeleted: boolean;
};

export interface TUserModel extends Model<TUser> {
  isUserExistsCheckByEmail(email: string): Promise<TUser | null>;
  isPasswordGivenCorrect(plainPassword: string,hashedPassword:string): Promise<boolean>;

}
