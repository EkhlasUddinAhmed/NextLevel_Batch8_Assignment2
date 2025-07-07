import express from 'express';

import { SemesterRegistrationController } from './semesterRegistration.controller';
import { SemesterRegistrationValidations } from './semesterRegistration.validation';
import validateRequest from '../../utils/validateRequest';

const semesterRegistrationRouter = express.Router();

semesterRegistrationRouter.post(
  '/create-semester-registration',

  validateRequest(
    SemesterRegistrationValidations.createSemesterRegistrationValidationSchema,
  ),
  SemesterRegistrationController.createSemesterRegistration,
);

semesterRegistrationRouter.get(
  '/:id',

  SemesterRegistrationController.getSingleSemesterRegistration,
);

semesterRegistrationRouter.patch(
  '/:id',

  validateRequest(
    SemesterRegistrationValidations.updateSemesterRegistrationValidationSchema,
  ),
  SemesterRegistrationController.updateSemesterRegistration,
);

// semesterRegistrationRouter.delete(
//   '/:id',

//   SemesterRegistrationController.deleteSemesterRegistration,
// );

semesterRegistrationRouter.get(
  '/',

  SemesterRegistrationController.getAllSemesterRegistrations,
);

export default semesterRegistrationRouter;
