import express from 'express';

import { AcademicDepartmentControllers } from './academicDepartment.controller';
import { AcademicDepartmentValidation } from './academicDepartment.validation';
import validateRequest from '../../utils/validateRequest';

const academicDepartmentRouter = express.Router();

academicDepartmentRouter.post(
  '/create-academic-department',

  validateRequest(
    AcademicDepartmentValidation.createAcademicDepartmentValidationSchema,
  ),
  AcademicDepartmentControllers.createAcademicDepartmemt,
);

academicDepartmentRouter.get(
  '/:_id',

  AcademicDepartmentControllers.getSingleAcademicDepartment,
);

academicDepartmentRouter.patch(
  '/:_id',

  validateRequest(
    AcademicDepartmentValidation.updateAcademicDepartmentValidationSchema,
  ),
  AcademicDepartmentControllers.updateAcademicDepartment,
);

academicDepartmentRouter.get(
  '/',

  AcademicDepartmentControllers.getAllAcademicDepartments,
);

export default academicDepartmentRouter;
