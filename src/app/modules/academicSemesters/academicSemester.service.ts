import AppError from '../../Errors/AppError';
import { AcademicSemesterNameCodeMapper } from './academicSemester.constant';
import {
  TAcademicSemester,
  TAcademicSemesterUpdate,
} from './academicSemester.interface';
import { AcademicSemesterModel } from './academicSemester.model';
import status from 'http-status';
const createAcademicSemesterIntoDB = async (semester: TAcademicSemester) => {
  if (AcademicSemesterNameCodeMapper[semester?.name] !== semester?.code) {
    throw new AppError(
      status.BAD_REQUEST,
      `code-${semester?.code} is not valid code for  ${semester?.name} semester. It will be ${AcademicSemesterNameCodeMapper[semester?.name]} `,
    );
  }

  const createdNewAcademicSemester =
    await AcademicSemesterModel.create(semester);

  return createdNewAcademicSemester;
};

const getSingleAcademicSemestersFromDB = async (_id: string) => {
  const semester = await AcademicSemesterModel.findById(_id);
  return semester;
};
const getAllAcademicSemestersFromDB = async () => {
  const allSemesters = await AcademicSemesterModel.find();
  return allSemesters;
};

const updateAcademicSemesterInDB = async (
  _id: string,
  payload: Partial<TAcademicSemesterUpdate>,
) => {
  const isSemesterAlreadyExists = await AcademicSemesterModel.findOne({
    name: payload.name,
    code: payload.code,
    year: payload.year,
  });
  if (isSemesterAlreadyExists) {
    throw new AppError(
      status.CONFLICT,
      `Semester  ${payload.name} in ${payload.year} is already existing...!!!`,
    );
  }

  if (
    payload?.name &&
    payload?.code &&
    AcademicSemesterNameCodeMapper[payload?.name] !== payload?.code
  ) {
    throw new AppError(
      status.BAD_REQUEST,
      `code-${payload?.code} is not valid code for  ${payload?.name} semester. It will be ${AcademicSemesterNameCodeMapper[payload?.name]} `,
    );
  }

  const updatedSemester = await AcademicSemesterModel.findByIdAndUpdate(
    _id,
    payload,
    { new: true },
  );

  return updatedSemester;
};
export const AcademicSemesterService = {
  createAcademicSemesterIntoDB,
  getSingleAcademicSemestersFromDB,
  getAllAcademicSemestersFromDB,
  updateAcademicSemesterInDB,
};
