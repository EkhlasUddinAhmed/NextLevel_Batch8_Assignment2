import express from 'express';

import { CourseControllers } from './course.controller';
import { CourseValidations } from './course.validation';
import validateRequest from '../../utils/validateRequest';

const courseRouter = express.Router();

courseRouter.post(
  '/create-course',
  validateRequest(CourseValidations.createCourseValidationSchema),
  CourseControllers.createCourse,
);

courseRouter.get(
  '/:_id',

  CourseControllers.getSingleCourse,
);

courseRouter.patch(
  '/:_id',

  validateRequest(CourseValidations.updateCourseValidationSchema),
  CourseControllers.updateCourse,
);

courseRouter.delete(
  '/:_id',

  CourseControllers.deleteCourse,
);

courseRouter.put(
  '/:courseId/assign-faculties',
  validateRequest(CourseValidations.CourseFacultyValidationSchema),
  CourseControllers.createCourseFaculty,
);

// router.get(
//   '/:courseId/get-faculties',

//   CourseControllers.getFacultiesWithCourse,
// );

// router.delete(
//   '/:courseId/remove-faculties',

//   validateRequest(CourseValidations.facultiesWithCourseValidationSchema),
//   CourseControllers.removeFacultiesFromCourse,
// );

courseRouter.get(
  '/',

  CourseControllers.getAllCourses,
);

export default courseRouter;
