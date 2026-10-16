import { Model, Types } from 'mongoose';

export type TStudent = {
  user: Types.ObjectId;
  name: string;
  email: string;
  profileImage?: string;
  phone: string;
  presentAddress: string;
  isDeleted: boolean;
};

export interface TStudentModel extends Model<TStudent> {
  isStudentExistsCheckById(_id: string): Promise<TStudent | null>;
  isStudentExistsCheckByEmail(email: string): Promise<TStudent | null>;
}
