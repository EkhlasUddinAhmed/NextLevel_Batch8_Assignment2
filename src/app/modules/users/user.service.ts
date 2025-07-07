import mongoose, { Query } from 'mongoose';
import AppError from '../../Errors/AppError';
import config from '../../config';
import { AcademicSemesterModel } from '../academicSemesters/academicSemester.model';
import { TStudent, TStudentModel } from '../students/student.interface';
import { StudentModel } from '../students/student.model';
import { TUser } from './user.interface';
import { UserModel } from './user.model';
import {
  generateAdminId,
  generateFacultyId,
  generateStudentId,
} from './user.utils';
import status from 'http-status';
import { TFaculty, TFacultyModel } from '../Faculty/faculty.interface';
import { AcademicDepartmentModel } from '../AcademicDepartment/academicDepartment.model';
import { FacultyModel } from '../Faculty/faculty.model';
import { TAdmin, TAdminModel } from '../Admin/admin.interface';
import { AdminModel } from '../Admin/admin.model';
import { JwtPayload } from 'jsonwebtoken';
import {
  deleteImageFileFromUploadsFolder,
  sendImageToCloudinary,
} from '../../utils/sendImageToCloudinary';
const createANewStudentIntoDB = async (
  student: TStudent,
  password: string,
  file: any,
) => {
  const user: Partial<TUser> = {};

  const isStudentExists = await StudentModel.findOne({ email: student?.email });

  if (isStudentExists) {
    throw new AppError(
      status.CONFLICT,
      `User with email:${student?.email} is already existing...!!`,
    );
  }

  user.password = password || (config.DEFAULT_PASSWORD as string);

  const academicSemester = await AcademicSemesterModel.findById(
    student?.admissionSemester,
  );

  if (!academicSemester) {
    throw new AppError(
      status.NOT_FOUND,
      'Student Admission Semester does not exist....!!',
    );
  }

  user.userId = await generateStudentId(academicSemester);

  user.role = 'student';
  user.email = student.email;
  // CLOUDINARY RELATED FUNCTIONALITY STARTS HERE......................!!!!
  if (file) {
    const imageName = `${student?.name?.firstName}-${user.userId}`;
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

    student.id = newUser[0].userId;
    student.user = newUser[0]._id;

    const createdNewStudent = await StudentModel.create([student], { session });

    if (!createdNewStudent.length) {
      throw new AppError(status.BAD_REQUEST, 'Failed to create Student...!!!');
    }

    await session.commitTransaction();
    await session.endSession();
    deleteImageFileFromUploadsFolder(file.path);
    return createdNewStudent[0];
  } catch (error: any) {
    await session.abortTransaction();
    await session.endSession();
    throw new AppError(status.BAD_REQUEST, error?.message);
  }
};

const createANewFacultyIntoDB = async (
  password: string,
  payload: TFaculty,
  file: any,
) => {
  // create a user object
  const user: Partial<TUser> = {};

  //if password is not given , use deafult password
  user.password = password || (config.DEFAULT_PASSWORD as string);

  //set faculty role
  user.role = 'faculty';
  //set faculty email
  user.email = payload.email;
  user.userId = await generateFacultyId();
  // CLOUDINARY RELATED FUNCTIONALITY STARTS HERE......................!!!!
  if (file) {
    const imageName = `${payload?.name?.firstName}-${user.userId}`;
    const cloudinaryResult = await sendImageToCloudinary(file.path, imageName);

    const profileImage = cloudinaryResult?.secure_url;
    payload.profileImage = profileImage;
  }
  // CLOUDINARY RELATED FUNCTIONALITY ENDS HERE......................!!!!

  // find academic department info
  const academicDepartment = await AcademicDepartmentModel.findById(
    payload.academicDepartment,
  );

  if (!academicDepartment) {
    throw new AppError(400, 'Academic department not found');
  }

  payload.academicFaculty = academicDepartment?.academicFaculty;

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
    payload.id = newUser[0].userId;
    payload.user = newUser[0]._id; //reference _id

    // create a faculty (transaction-2)

    const newFaculty = await FacultyModel.create([payload], { session });

    if (!newFaculty.length) {
      throw new AppError(status.BAD_REQUEST, 'Failed to create faculty');
    }

    await session.commitTransaction();
    await session.endSession();
    deleteImageFileFromUploadsFolder(file.path);
    return newFaculty[0];
  } catch (err: any) {
    await session.abortTransaction();
    await session.endSession();
    throw new Error(err);
  }
};

const createANewAdminIntoDB = async (
  password: string,
  payload: TAdmin,
  file: any,
) => {
  // create a user object
  const user: Partial<TUser> = {};

  //if password is not given , use deafult password
  user.password = password || (config.DEFAULT_PASSWORD as string);

  //set faculty role
  user.role = 'admin';
  //set faculty email
  user.email = payload.email;
  user.userId = await generateAdminId();
  // CLOUDINARY RELATED FUNCTIONALITY STARTS HERE......................!!!!
  if (file) {
    const imageName = `${payload?.name?.firstName}-${user.userId}`;
    const cloudinaryResult = await sendImageToCloudinary(file.path, imageName);

    const profileImage = cloudinaryResult?.secure_url;
    payload.profileImage = profileImage;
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
    payload.id = newUser[0].userId;
    payload.user = newUser[0]._id; //reference _id

    // create a faculty (transaction-2)

    const newAdmin = await AdminModel.create([payload], { session });

    if (!newAdmin.length) {
      throw new AppError(status.BAD_REQUEST, 'Failed to create Admin');
    }

    await session.commitTransaction();
    await session.endSession();
    deleteImageFileFromUploadsFolder(file.path);
    return newAdmin[0];
  } catch (err: any) {
    await session.abortTransaction();
    await session.endSession();
    throw new Error(err);
  }
};

const getMeFromDB = async (user: JwtPayload) => {
  let getUser = null;

  const { userId, role, email } = user;
  if (role === 'admin') {
    getUser = await AdminModel.findOne({
      id: userId,
      email,
    }).populate('user');
  }
  if (role === 'faculty') {
    getUser = await FacultyModel.findOne({
      id: userId,
      email,
    }).populate('user');
  }
  if (role === 'student') {
    getUser = await StudentModel.findOne({
      id: userId,
      email,
    }).populate('user');
  }

  return getUser;
};
export const UserService = {
  createANewStudentIntoDB,
  createANewFacultyIntoDB,
  createANewAdminIntoDB,
  getMeFromDB,
};
