import { Model, Types } from 'mongoose';

export type TAdmin = {
  user: Types.ObjectId;
  name: string;
  email: string;
  profileImage?: string;
  contactNo: string;
  presentAddress: string;
  isDeleted: boolean;
};

export interface TAdminModel extends Model<TAdmin> {
  // eslint-disable-next-line no-unused-vars
  isAdminExists(email: string): Promise<TAdmin | null>;
}
