import { USER_ROLE } from './../Auth/Auth.constant';
import { StudentValidations } from './../students/student.validation';

import { UserController } from './user.controller';
import express, { NextFunction, Request, Response } from 'express';

import validateRequest from '../../utils/validateRequest';
import { FacultyValidations } from '../Faculty/faculty.validation';
import { AdminValidations } from '../Admin/admin.validation';

import auth from '../Auth/Auth.authorization';
import { upload } from '../../utils/sendImageToCloudinary';

const userRouter = express.Router();
userRouter.post(
  '/create-student',
  auth(USER_ROLE.superAdmin, USER_ROLE.admin),
  upload.single('file'),
  (req: Request, res: Response, next: NextFunction) => {
    req.body = JSON.parse(req.body.data);
    next();
  },
  validateRequest(StudentValidations.StudentCreationValidationSchema),
  UserController.createANewStudent,
);

userRouter.post(
  '/create-faculty',
  auth(USER_ROLE.superAdmin, USER_ROLE.admin),
  upload.single('file'),
  (req: Request, res: Response, next: NextFunction) => {
    req.body = JSON.parse(req.body.data);
    next();
  },
  validateRequest(FacultyValidations.createFacultyValidationSchema),
  UserController.createANewFaculty,
);
userRouter.post(
  '/create-admin',
  auth(USER_ROLE.superAdmin, USER_ROLE.admin),
  upload.single('file'),
  (req: Request, res: Response, next: NextFunction) => {
    req.body = JSON.parse(req.body.data);
    next();
  },
  validateRequest(AdminValidations.createAdminValidationSchema),
  UserController.createANewAdmin,
);

userRouter.get(
  '/me',
  auth(USER_ROLE.admin, USER_ROLE.faculty, USER_ROLE.student),
  UserController.getMe,
);
export default userRouter;
