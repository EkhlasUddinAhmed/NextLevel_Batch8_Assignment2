import express from 'express';

import { FacultyControllers } from './faculty.controller';
import { updateFacultyValidationSchema } from './faculty.validation';
import validateRequest from '../../utils/validateRequest';

const facultyRouter = express.Router();

facultyRouter.get('/:id', FacultyControllers.getSingleFaculty);

facultyRouter.patch(
  '/:id',
  validateRequest(updateFacultyValidationSchema),
  FacultyControllers.updateFaculty,
);

facultyRouter.delete('/:id', FacultyControllers.deleteFaculty);

facultyRouter.get('/', FacultyControllers.getAllFaculties);

export default facultyRouter;
