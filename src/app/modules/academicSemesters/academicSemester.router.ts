import express from 'express';
import { AcademicSemesterController } from './academicSemester.controller';
import validateRequest from '../../utils/validateRequest';
import { AcademicSemesterValidations } from './academicSemester.validation';
const academicSemesterRouter = express.Router();

academicSemesterRouter.post(
  '/create-academic-semester',
  validateRequest(
    AcademicSemesterValidations.AcademicSemesterCreationValidationSchema,
  ),
  AcademicSemesterController.createANewAcademicSemester,
);

academicSemesterRouter.get('/:_id', AcademicSemesterController.getASemester);
academicSemesterRouter.get('/', AcademicSemesterController.getAllSemesters);
academicSemesterRouter.patch(
  '/:_id',
  validateRequest(
    AcademicSemesterValidations.AcademicSemesterUpdateValidationSchema,
  ),
  AcademicSemesterController.updateASemester,
);

export default academicSemesterRouter;
