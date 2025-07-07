import httpStatus from 'http-status';
import mongoose from 'mongoose';

import { CourseSearchableFields } from './course.constant';
import { TCourse, TCoursefaculty, TCourseTeacher } from './course.interface';
import { CourseFacultyModel, CourseModel } from './course.model';
import QueryBuilder from '../QueryBuilder/QueryBuilder';
import AppError from '../../Errors/AppError';

const createCourseIntoDB = async (payload: TCourse) => {
  const result = await CourseModel.create(payload);
  return result;
};

const getAllCoursesFromDB = async (query: Record<string, unknown>) => {
  const courseQuery = new QueryBuilder(
    CourseModel.find().populate('preRequisiteCourses.course'),
    query,
  )
    .search(CourseSearchableFields)
    .filter()
    .sort()
    .paginate()
    .fields();

  const result = await courseQuery.modelQuery;

  return result;
};

const getSingleCourseFromDB = async (_id: string) => {
  const result = await CourseModel.findById(_id).populate(
    'preRequisiteCourses.course',
  );
  return result;
};

const updateCourseIntoDB = async (_id: string, payload: Partial<TCourse>) => {
  const { preRequisiteCourses, ...remainingPrimitiveData } = payload;
  console.log({ preRequisiteCourses, remainingPrimitiveData });

  const session = await mongoose.startSession();
  let updatedCourse;

  try {
    await session.startTransaction();
    if (Object.keys(remainingPrimitiveData).length > 0) {
      updatedCourse = await CourseModel.findByIdAndUpdate(
        _id,
        remainingPrimitiveData,
        {
          new: true,
          session,
          runValidators: true,
        },
      );

      if (!updatedCourse) {
        throw new AppError(
          httpStatus.BAD_REQUEST,
          'Failed To Update Primitive Course Data',
        );
      }
    }

    if (preRequisiteCourses && preRequisiteCourses.length > 0) {
      const idOfTheCourseToBeDeleted = preRequisiteCourses
        .filter((el) => el.isDeleted)
        .map((el) => el.course);

      updatedCourse = await CourseModel.findByIdAndUpdate(
        _id,
        {
          $pull: {
            preRequisiteCourses: {
              course: { $in: idOfTheCourseToBeDeleted },
            },
          },
        },
        {
          new: true,
          session,
          runValidators: true,
        },
      );

      if (!updatedCourse) {
        throw new AppError(
          httpStatus.BAD_REQUEST,
          'Failed To Delete Pre-Requisite Courses..!!',
        );
      }
    }

    if (preRequisiteCourses && preRequisiteCourses.length > 0) {
      const cursesToBeAdded = preRequisiteCourses.filter((el) => !el.isDeleted);

      console.log({ cursesToBeAdded });

      updatedCourse = await CourseModel.findByIdAndUpdate(
        _id,
        {
          $addToSet: { preRequisiteCourses: { $each: cursesToBeAdded } },
        },
        {
          new: true,
          session,
          runValidators: true,
        },
      );

      if (!updatedCourse) {
        throw new AppError(httpStatus.BAD_REQUEST, 'Failed to Add Courses');
      }
    }

    await session.commitTransaction();
    await session.endSession();
    if (updatedCourse) {
      return updatedCourse;
    } else {
      return 'Nothing is Updated..!!!';
    }
  } catch (error) {
    await session.abortTransaction();
    await session.endSession();
    throw new AppError(httpStatus.BAD_REQUEST, 'Failed To Update  Course ');
  }
};

const deleteCourseFromDB = async (_id: string) => {
  const result = await CourseModel.findByIdAndUpdate(
    _id,
    { isDeleted: true },
    {
      new: true,
    },
  );
  return result;
};

// const assignFacultiesWithCourseIntoDB = async (
//   id: string,
//   payload: Partial<TCoursefaculty>,
// ) => {
//   const result = await CourseFaculty.findByIdAndUpdate(
//     id,
//     {
//       course: id,
//       $addToSet: { faculties: { $each: payload } },
//     },
//     {
//       upsert: true,
//       new: true,
//     },
//   );
//   return result;
// };

// const getFacultiesWithCourseFromDB = async (courseId: string) => {
//   const result = await CourseFaculty.findOne({ course: courseId }).populate(
//     'faculties',
//   );
//   return result;
// };

// const removeFacultiesFromCourseFromDB = async (
//   id: string,
//   payload: Partial<TCoursefaculty>,
// ) => {
//   const result = await CourseFaculty.findByIdAndUpdate(
//     id,
//     {
//       $pull: { faculties: { $in: payload } },
//     },
//     {
//       new: true,
//     },
//   );
//   return result;
// };

const createCourseFacultyIntoDB = async (
  courseId: string,
  payload: TCourseTeacher[],
) => {
  const facultiesToBeAdded = payload.filter((el) => el.isAdded);
  const facultiesToBeDeleted = payload
    .filter((el) => !el.isAdded)
    .map((el) => el.facultyId);

  console.log({ facultiesToBeAdded });
  console.log({ facultiesToBeDeleted });
  let updatedCourseFaculty;
  const session = await mongoose.startSession();
  try {
    await session.startTransaction();
    if (facultiesToBeAdded.length > 0) {
      updatedCourseFaculty = await CourseFacultyModel.findByIdAndUpdate(
        courseId,
        {
          course: courseId,
          $addToSet: { faculties: { $each: facultiesToBeAdded } },
        },
        {
          new: true,
          session,
          upsert: true,
        },
      );

      if (!updatedCourseFaculty) {
        throw new AppError(
          httpStatus.BAD_REQUEST,
          'Failed to add Faculties Into Course',
        );
      }
    }

    if (facultiesToBeDeleted.length > 0) {
      updatedCourseFaculty = await CourseFacultyModel.findByIdAndUpdate(
        courseId,
        {
          $pull: { faculties: { facultyId: { $in: facultiesToBeDeleted } } },
        },
        {
          new: true,
          session,
        },
      );

      if (!updatedCourseFaculty) {
        throw new AppError(
          httpStatus.BAD_REQUEST,
          'Failed to Delete Faculties Into Course',
        );
      }
    }

    await session.commitTransaction();
    await session.endSession();
    return updatedCourseFaculty;
  } catch (error) {
    await session.abortTransaction();
    await session.endSession();
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Failed to Add or Delete Faculties from course',
    );
  }
};

// [
//   { facultyId: '681cadf6b717e0ef585faf31', isAdded: true },
//   { facultyId: '681cadf6b717e0ef585faf31', isAdded: true },
//   { facultyId: '681cb14c8fa9640500db2bd3', isAdded: true }
// ]

export const CourseServices = {
  createCourseIntoDB,
  getAllCoursesFromDB,
  getSingleCourseFromDB,
  updateCourseIntoDB,
  deleteCourseFromDB,
  createCourseFacultyIntoDB,
};
