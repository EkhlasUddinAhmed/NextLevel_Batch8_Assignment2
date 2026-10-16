import mongoose from 'mongoose';
import { StudentModel } from './student.model';
import AppError from '../../Errors/AppError';
import status from 'http-status';
import { UserModel } from '../users/user.model';
import { TStudent } from './student.interface';

const getAllStudentsFromDB = async () => {
  const allStudents = await StudentModel.find().populate("user");
  return allStudents;
};

const getASingleStudentFromDBBYObjectId = async (_id: string) => {
  const gotAStudent = await StudentModel.findById(_id).populate("user");

  return gotAStudent;
};

const deleteAStudentFromDB = async (_id: string) => {
  const checkingStudentExistsOrNot = await StudentModel.isStudentExistsCheckById(_id);

  if (!checkingStudentExistsOrNot) {
    throw new AppError(status.NOT_FOUND, 'Student Not Found To Delete');
  }

  const session = await mongoose.startSession();
  try {
    await session.startTransaction();
    const deletedStudent = await StudentModel.findByIdAndUpdate(
      _id,
      { isDeleted: true },
      { new: true, session: session },
    );

    if (!deletedStudent) {
      throw new AppError(status.BAD_REQUEST, 'Failed To Delete Student');
    }

    const deletedUser = await UserModel.findByIdAndUpdate(
      deletedStudent?.user,
      {
        isDeleted: true,
      },
      {
        new: true,
        session: session,
      },
    );

    if (!deletedUser) {
      throw new AppError(status.BAD_REQUEST, 'Failed To Delete User...!!');
    }

    await session.commitTransaction();
    await session.endSession();
    return deletedStudent;
  } catch (error) {
    await session.abortTransaction();
    await session.endSession();
    throw new AppError(status.BAD_REQUEST, 'Failed To Delete Student...!!');
  }
};

// const updateAStudentINDB = async (_id: string, payload: Partial<TStudent>) => {
//   const isStudentExists = await StudentModel.isStudentExistsCheckById(_id);
//   if (!isStudentExists) {
//     throw new AppError(
//       status.BAD_REQUEST,
//       'Student does not exist to update...!!!',
//     );
//   }

//   const { name, guardian, localGuardian, ...remaningPrimitiveFields } = payload;

//   const modifiedFieldData: Record<string, any> = { ...remaningPrimitiveFields };

//   // flatting the name object
//   if (name && Object.keys(name).length) {
//     for (const [key, value] of Object.entries(name)) {
//       modifiedFieldData[`name.${key}`] = value;
//     }
//   }

//   // flatting the guardian object
//   if (guardian && Object.keys(guardian).length) {
//     for (const [key, value] of Object.entries(guardian)) {
//       modifiedFieldData[`guardian.${key}`] = value;
//     }
//   }
//   // flatting the localGuardian object
//   if (localGuardian && Object.keys(localGuardian).length) {
//     for (const [key, value] of Object.entries(localGuardian)) {
//       modifiedFieldData[`localGuardian.${key}`] = value;
//     }
//   }

//   const updatedStudent = await StudentModel.findByIdAndUpdate(
//     _id,
//     modifiedFieldData,
//     {
//       new: true,
//       runValidators: true,
//     },
//   );

//   return updatedStudent;
// };

export const StudentServices = {
  getASingleStudentFromDBBYObjectId,
  getAllStudentsFromDB,
  deleteAStudentFromDB,
};
