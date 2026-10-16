import mongoose from 'mongoose';
import AppError from '../../Errors/AppError';
import config from '../../config';

import { TStudent } from '../students/student.interface';
import { StudentModel } from '../students/student.model';
import { TUser } from './user.interface';
import { UserModel } from './user.model';

import status from 'http-status';

import { JwtPayload } from 'jsonwebtoken';
import { sendImageToCloudinary } from '../../utils/sendImageToCloudinary';
import { TAdmin } from '../Admin/admin.interface';
import { AdminModel } from '../Admin/admin.model';
import { USER_ROLE } from '../Auth/Auth.constant';
const createANewStudentIntoDB = async (
  student: TStudent,
  password: string,
  file: any,
) => {
  const user: Partial<TUser> = {};
  console.log('From Create Student: Student is:', student);

  const isStudentExists = await StudentModel.findOne({ email: student?.email });

  if (isStudentExists) {
    throw new AppError(
      status.CONFLICT,
      `User with email:${student?.email} is already existing...!!`,
    );
  }

  user.password = password || (config.DEFAULT_PASSWORD as string);

  user.role = 'student';
  user.email = student.email;
  user.name=student.name;
  // CLOUDINARY RELATED FUNCTIONALITY STARTS HERE......................!!!!
  if (file) {
    const imageName = `St:${Date.now()}-${student?.name}`;
    const cloudinaryResult = await sendImageToCloudinary(file.path, imageName);

    const profileImage = cloudinaryResult?.secure_url;
    student.profileImage = profileImage;
  }

  // CLOUDINARY RELATED FUNCTIONALITY ENDS HERE......................!!!!
  const session = await mongoose.startSession();
  try {
    await session.startTransaction();
    const newUser = await UserModel.create([user], { session });

    if (!newUser.length) {
      throw new AppError(status.BAD_REQUEST, 'Failed to create user...!!!');
    }

    // student.id = newUser[0].userId;
    student.user = newUser[0]._id;

    const createdNewStudent = await StudentModel.create([student], { session });

    if (!createdNewStudent.length) {
      throw new AppError(status.BAD_REQUEST, 'Failed to Registration...!!!');
    }

    await session.commitTransaction();
    await session.endSession();
    // deleteImageFileFromUploadsFolder(file.path);
    return createdNewStudent[0];
  } catch (error: any) {
    await session.abortTransaction();
    await session.endSession();
    throw new AppError(status.BAD_REQUEST, error?.message);
  }
};

const createANewAdminIntoDB = async (
  admin: TAdmin,
  password: string,
  file: any,
) => {
  // create a user object
  const user: Partial<TUser> = {};

  //if password is not given , use deafult password
  user.password = password || (config.DEFAULT_PASSWORD as string);

  //set faculty role
  user.role = 'admin';
  //set faculty email
  user.email = admin.email;

  // CLOUDINARY RELATED FUNCTIONALITY STARTS HERE......................!!!!
  if (file) {
    const imageName = `Adm:${Date.now()}-${admin?.name}`;
    const cloudinaryResult = await sendImageToCloudinary(file.path, imageName);

    const profileImage = cloudinaryResult?.secure_url;
    admin.profileImage = profileImage;
  }
  // CLOUDINARY RELATED FUNCTIONALITY ENDS HERE......................!!!!

  const session = await mongoose.startSession();

  try {
    session.startTransaction();
    //set  generated id

    // create a user (transaction-1)
    const newUser = await UserModel.create([user], { session }); // array

    //create a faculty
    if (!newUser.length) {
      throw new AppError(status.BAD_REQUEST, 'Failed to create user');
    }
    // set id , _id as user

    admin.user = newUser[0]._id; //reference _id

    // create a faculty (transaction-2)

    const newAdmin = await AdminModel.create([admin], { session });

    if (!newAdmin.length) {
      throw new AppError(status.BAD_REQUEST, 'Failed to create Admin');
    }

    await session.commitTransaction();
    await session.endSession();
    // deleteImageFileFromUploadsFolder(file.path);
    return newAdmin[0];
  } catch (err: any) {
    await session.abortTransaction();
    await session.endSession();
    throw new Error(err);
  }
};

const getMeFromDB = async (user: JwtPayload) => {
  let getUser = null;

  const { role, email } = user;

  if (role === USER_ROLE.admin) {
    getUser = await AdminModel.findOne({ email }).populate('user');
  }

  if (role === USER_ROLE.student) {
    getUser = await StudentModel.findOne({ email }).populate('user');
  }

  return getUser;
};
export const UserService = {
  createANewStudentIntoDB,
  getMeFromDB,
  createANewAdminIntoDB,
};
