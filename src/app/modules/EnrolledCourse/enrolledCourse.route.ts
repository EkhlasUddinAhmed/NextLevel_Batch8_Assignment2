import express from 'express';

import { EnrolledCourseControllers } from './enrolledCourse.controller';
import { EnrolledCourseValidations } from './enrolledCourse.validaton';
import auth from '../Auth/Auth.authorization';
import validateRequest from '../../utils/validateRequest';
import { USER_ROLE } from '../Auth/Auth.constant';

const EnrolledCourseRouter = express.Router();

EnrolledCourseRouter.post(
  '/create-enrolled-course',
  auth(USER_ROLE.student),
  validateRequest(
    EnrolledCourseValidations.createEnrolledCourseValidationZodSchema,
  ),
  EnrolledCourseControllers.createEnrolledCourse,
);

// router.get(
//   '/',
//   auth(USER_ROLE.faculty),
//   EnrolledCourseControllers.getAllEnrolledCourses,
// );

// router.get(
//   '/my-enrolled-courses',
//   auth(USER_ROLE.student),
//   EnrolledCourseControllers.getMyEnrolledCourses,
// );

EnrolledCourseRouter.patch(
  '/update-enrolled-course-marks',
  auth(USER_ROLE.admin, USER_ROLE.faculty),
  validateRequest(
    EnrolledCourseValidations.updateEnrolledCourseMarksValidationZodSchema,
  ),
  EnrolledCourseControllers.updateEnrolledCourseMarks,
);

export default EnrolledCourseRouter;
