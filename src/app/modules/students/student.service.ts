import mongoose from 'mongoose';
import { StudentModel } from './student.model';
import AppError from '../../Errors/AppError';
import status from 'http-status';
import { UserModel } from '../users/user.model';
import { TStudent } from './student.interface';
import QueryBuilder from '../QueryBuilder/QueryBuilder';
const getAllStudentsFromDB = async (query: Record<string, unknown>) => {
  const studentSearchingFields = [
    'name.firstName',
    'name.lastName',
    'contactNo,',
    'emergencyContactNo',
    'guardian.fatherName',
    'guardian.fatherContactNo',
    'guardian.motherContactNo',
  ];
  const queryObj = { ...query };

  const excludeSearchingFields = [
    'searchTerm',
    'sort',
    'limit',
    'page',
    'fields',
  ];

  excludeSearchingFields.forEach((el) => delete queryObj[el]);

  const studentQueryBuilder = new QueryBuilder(StudentModel.find(), query)
    .search(studentSearchingFields)
    .filter()
    .sort()
    .paginate()
    .fields();

  const allStudents = await studentQueryBuilder.modelQuery
    .populate('user')
    .populate({
      path: 'admissionSemester',
      model: 'AcademicSemester',
    })
    .populate({
      path: 'academicDepartment',
      model: 'AcademicDepartment',
      populate: {
        path: 'academicFaculty',
        model: 'AcademicFaculty',
      },
    });
  const metaData = await studentQueryBuilder.metadata();
  // const searchTerm = query?.searchTerm || '';

  // const searchingObject = {
  //   $or: studentSearchingFields.map((field) => {
  //     return {
  //       [field]: { $regex: searchTerm, $options: 'i' },
  //     };
  //   }),
  // };

  // const getAllStudentsBySearchTerm = StudentModel.find(searchingObject);

  // const getAllStudentsByEmail = getAllStudentsBySearchTerm.find(queryObj);

  // const sort = (query?.sort as string) || '-createdAt';
  // const sortQuery = getAllStudentsByEmail;

  // const limit = (query?.limit as number) || 3;

  // const limitQuery = sortQuery.sort(sort);

  // const page = (query?.page as number) || 1;
  // const skip = (page - 1) * limit;

  // const paginationQuery = limitQuery.skip(skip).limit(limit);

  // let fields = query?.fields || '-__v';

  // if (query?.fields) {
  //   fields = (query?.fields as string)?.split(',')?.join(' ');
  // }

  // const fieldsQuery = paginationQuery;
  // // ['name.firstName', 'email']
  // const allStudents = await fieldsQuery.select(fields as string);

  return {
    metaData,
    allStudents,
  };
};

const getASingleStudentFromDBBYObjectId = async (_id: string) => {
  const gotAStudent = await StudentModel.findById(_id)
    .populate({
      path: 'admissionSemester',
      model: 'AcademicSemester',
    })
    .populate({
      path: 'academicDepartment',
      model: 'AcademicDepartment',
      populate: {
        path: 'academicFaculty',
        model: 'AcademicFaculty',
      },
    });

  return gotAStudent;
};

const deleteAStudentFromDB = async (_id: string) => {
  const checkingStudentExistsOrNot = await StudentModel.isStudentExists(_id);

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

const updateAStudentINDB = async (_id: string, payload: Partial<TStudent>) => {
  const isStudentExists = await StudentModel.isStudentExists(_id);
  if (!isStudentExists) {
    throw new AppError(
      status.BAD_REQUEST,
      'Student does not exist to update...!!!',
    );
  }

  const { name, guardian, localGuardian, ...remaningPrimitiveFields } = payload;

  const modifiedFieldData: Record<string, any> = { ...remaningPrimitiveFields };

  // flatting the name object
  if (name && Object.keys(name).length) {
    for (const [key, value] of Object.entries(name)) {
      modifiedFieldData[`name.${key}`] = value;
    }
  }

  // flatting the guardian object
  if (guardian && Object.keys(guardian).length) {
    for (const [key, value] of Object.entries(guardian)) {
      modifiedFieldData[`guardian.${key}`] = value;
    }
  }
  // flatting the localGuardian object
  if (localGuardian && Object.keys(localGuardian).length) {
    for (const [key, value] of Object.entries(localGuardian)) {
      modifiedFieldData[`localGuardian.${key}`] = value;
    }
  }

  const updatedStudent = await StudentModel.findByIdAndUpdate(
    _id,
    modifiedFieldData,
    {
      new: true,
      runValidators: true,
    },
  );

  return updatedStudent;
};

export const StudentServices = {
  getASingleStudentFromDBBYObjectId,
  getAllStudentsFromDB,
  deleteAStudentFromDB,
  updateAStudentINDB,
};
