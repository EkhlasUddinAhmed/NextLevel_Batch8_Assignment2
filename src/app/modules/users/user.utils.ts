import { UserModel } from './user.model';
import { TAcademicSemester } from '../academicSemesters/academicSemester.interface';

export const generateStudentId = async (semester: TAcademicSemester) => {
  const searchParams = `${semester.year}${semester.code}`;
  const getLastStudentId = await UserModel.findOne(
    {
      role: 'student',
      userId: { $regex: `${searchParams}`, $options: 'i' },
    },
    {
      userId: 1,
      _id: 0,
    },
  )
    .sort({
      createdAt: -1,
    })
    .lean();

  let generatedStudentId;
  if (!getLastStudentId) {
    generatedStudentId = searchParams + '0001';
  } else {
    const lastfourDigits = Number(getLastStudentId?.userId.substring(6)) + 1;
    generatedStudentId =
      searchParams + lastfourDigits.toString().padStart(4, '0');
  }

  return generatedStudentId;
};

export const generateFacultyId = async () => {
  const getLasFalultyId = await UserModel.findOne(
    {
      role: 'faculty',
      userId: { $regex: 'F-', $options: 'i' },
    },
    {
      userId: 1,
      _id: 0,
    },
  )
    .sort({
      createdAt: -1,
    })
    .lean();

  let generatedFacultyId;
  if (!getLasFalultyId) {
    generatedFacultyId = 'F-' + '0001';
  } else {
    const lastfourDigits = Number(getLasFalultyId?.userId.substring(2)) + 1;
    generatedFacultyId =
      "F-" + lastfourDigits.toString().padStart(4, '0');
  }

  return generatedFacultyId;
};


export const generateAdminId=async()=>{
  const getLasAdminId = await UserModel.findOne(
    {
      role: 'admin',
      userId: { $regex: 'A-', $options: 'i' },
    },
    {
      userId: 1,
      _id: 0,
    },
  )
    .sort({
      createdAt: -1,
    })
    .lean();

  let generatedAdminId;
  if (!getLasAdminId) {
    generatedAdminId = 'A-' + '0001';
  } else {
    const lastfourDigits = Number(getLasAdminId?.userId.substring(2)) + 1;
    generatedAdminId =
      "A-" + lastfourDigits.toString().padStart(4, '0');
  }

  return generatedAdminId;
}