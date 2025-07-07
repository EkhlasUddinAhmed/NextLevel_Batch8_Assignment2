import httpStatus from 'http-status';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { CourseServices } from './course.service';

const createCourse = catchAsync(async (req, res, next) => {
  const result = await CourseServices.createCourseIntoDB(req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Course is created successfully',
    data: result,
  });
});

const getAllCourses = catchAsync(async (req, res, next) => {
  const result = await CourseServices.getAllCoursesFromDB(req.query);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Course are retrieved successfully',
    data: result,
  });
});

const getSingleCourse = catchAsync(async (req, res, next) => {
  const { _id } = req.params;
  const result = await CourseServices.getSingleCourseFromDB(_id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Course is retrieved successfully',
    data: result,
  });
});

const updateCourse = catchAsync(async (req, res, next) => {
  const { _id } = req.params;
  const result = await CourseServices.updateCourseIntoDB(_id, req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'course is updated successfully',
    data: result,
  });
});

const deleteCourse = catchAsync(async (req, res, next) => {
  const { _id } = req.params;
  const result = await CourseServices.deleteCourseFromDB(_id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Course is deleted successfully',
    data: result,
  });
});

// const assignFacultiesWithCourse = catchAsync(async (req, res) => {
//   const { courseId } = req.params;
//   const { faculties } = req.body;

//   const result = await CourseServices.assignFacultiesWithCourseIntoDB(
//     courseId,
//     faculties,
//   );

//   sendResponse(res, {
//     statusCode: httpStatus.OK,
//     success: true,
//     message: 'Faculties assigned  successfully',
//     data: result,
//   });
// });

// const getFacultiesWithCourse = catchAsync(async (req, res) => {
//   const { courseId } = req.params;

//   const result = await CourseServices.getFacultiesWithCourseFromDB(courseId);

//   sendResponse(res, {
//     statusCode: httpStatus.OK,
//     success: true,
//     message: 'Faculties retrieved successfully',
//     data: result,
//   });
// });

// const removeFacultiesFromCourse = catchAsync(async (req, res) => {
//   const { courseId } = req.params;
//   const { faculties } = req.body;

//   const result = await CourseServices.removeFacultiesFromCourseFromDB(
//     courseId,
//     faculties,
//   );

//   sendResponse(res, {
//     statusCode: httpStatus.OK,
//     success: true,
//     message: 'Faculties removed successfully',
//     data: result,
//   });
// });

const createCourseFaculty = catchAsync(async (req, res, next) => {
  const { courseId } = req.params;
  const { faculties } = req.body;
  const result = await CourseServices.createCourseFacultyIntoDB(
    courseId,
    faculties,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: ' Faculties are Successfully added or removed from the course',
    data: result,
  });
});

export const CourseControllers = {
  createCourse,
  getSingleCourse,
  getAllCourses,
  updateCourse,
  deleteCourse,
  createCourseFaculty,
};
