import express from 'express';
import { OfferedCourseControllers } from './OfferedCourse.controller';
import { OfferedCourseValidations } from './OfferedCourse.validation';
import validateRequest from '../../utils/validateRequest';

const offeredCourseRouter = express.Router();

offeredCourseRouter.get(
  '/',

  OfferedCourseControllers.getAllOfferedCourses,
);

// offeredCourseRouter.get(
//   '/my-offered-courses',

//   OfferedCourseControllers.getMyOfferedCourses,
// );

offeredCourseRouter.get(
  '/:id',

  OfferedCourseControllers.getSingleOfferedCourses,
);

offeredCourseRouter.post(
  '/create-offered-course',

  OfferedCourseControllers.createOfferedCourse,
);

offeredCourseRouter.patch(
  '/:id',

  validateRequest(OfferedCourseValidations.updateOfferedCourseValidationSchema),
  OfferedCourseControllers.updateOfferedCourse,
);

offeredCourseRouter.delete(
  '/:id',

  OfferedCourseControllers.deleteOfferedCourseFromDB,
);

export default offeredCourseRouter;
