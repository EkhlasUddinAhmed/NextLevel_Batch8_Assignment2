import express from 'express';

import { AcademicFacultyControllers } from './academicFaculty.controller';
import { AcademicFacultyValidation } from './academicFaculty.validation';
import validateRequest from '../../utils/validateRequest';

const academicFacultyRouter = express.Router();

academicFacultyRouter.post(
  '/create-academic-faculty',
  validateRequest(
    AcademicFacultyValidation.createAcademicFacultyValidationSchema,
  ),
  AcademicFacultyControllers.createAcademicFaculty,
);

academicFacultyRouter.get(
  '/:_id',

  AcademicFacultyControllers.getSingleAcademicFaculty,
);

academicFacultyRouter.patch(
  '/:_id',

  validateRequest(
    AcademicFacultyValidation.updateAcademicFacultyValidationSchema,
  ),
  AcademicFacultyControllers.updateAcademicFaculty,
);

academicFacultyRouter.get(
  '/',

  AcademicFacultyControllers.getAllAcademicFaculties,
);

export default academicFacultyRouter;
