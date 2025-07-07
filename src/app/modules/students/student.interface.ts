import { Model, Types } from 'mongoose';
export type TBloodGroup =
  | 'A+'
  | 'A-'
  | 'B+'
  | 'B-'
  | 'AB+'
  | 'AB-'
  | 'O+'
  | 'O-'
  | null
  | undefined;

export type TName = {
  firstName: string;
  middleName?: string;
  lastName: string;
};

export type TGuardian = {
  fatherName: string;
  fatherOccupation: string;
  fatherContactNo: string;
  motherName: string;
  motherOccupation?: string;
  motherContactNo: string;
};

export type TLocalGuardian = {
  guardianName: string;
  guardianOccupation?: string;
  guardianContactNo: string;
};

export type TStudent = {
  id:string;
  user: Types.ObjectId;
  name: TName;
  gender: 'male' | 'female' | 'others';
  email: string;
  profileImage?: string;
  dob: string;
  contactNo: string;
  emergencyContactNo: string;
  BloodGroup?: TBloodGroup;
  presentAddress: string;
  permanentAddress: string;
  guardian: TGuardian;
  localGuardian: TLocalGuardian;
  isDeleted: boolean;
  admissionSemester: Types.ObjectId;
  academicDepartment: Types.ObjectId;
};

//  Creating Custom Instance Method...
// export interface TStudentMethods {
//   isStudentExists(email: string): Promise<TStudent | null>;
// }

// export type TStudentModel = Model<TStudent, {}, TStudentMethods>;

// Creating Custom Static Methods

export interface TStudentModel extends Model<TStudent> {
  isStudentExists(_id: string): Promise<TStudent | null>;
}
