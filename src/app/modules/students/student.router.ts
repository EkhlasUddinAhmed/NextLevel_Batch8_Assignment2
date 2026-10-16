import express from 'express';
import { StudentControllers } from './student.controller';
import validateRequest from '../../utils/validateRequest';
import { StudentValidations } from './student.validation';
import auth from '../Auth/Auth.authorization';
import { USER_ROLE } from '../Auth/Auth.constant';

const studentRouter = express.Router();

// studentRouter.get('/:_id', StudentControllers.getANewStudentBYID);
studentRouter.get(
  '/:_id',
  auth(USER_ROLE.admin, USER_ROLE.superAdmin),
  StudentControllers.getAStudentBYID,
);
studentRouter.get(
  '/',
  auth(USER_ROLE.admin, USER_ROLE.superAdmin),
  StudentControllers.getAllStudents,
);
studentRouter.delete(
  '/:_id',
  auth(USER_ROLE.admin, USER_ROLE.superAdmin),
  StudentControllers.deleteAStudent,
);
// studentRouter.patch(
//   '/:_id',
//   validateRequest(StudentValidations.StudentUpdateValidationSchema),
//   StudentControllers.updateAStudent,
// );

export default studentRouter;
