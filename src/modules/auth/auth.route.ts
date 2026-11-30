import express from 'express';
import { AuthController } from './auth.controller';
import validateRequest from '../../app/utils/validateRequest';
import { UserValidation } from './auth.validation';

const authRoute = express.Router();

authRoute.post(
  '/signup',
  validateRequest(UserValidation.userCreationValidation),
  AuthController.signUpANewUser,
);
authRoute.post(
  '/login',
  validateRequest(UserValidation.LoginValidation),
  AuthController.userLogin,
);
authRoute.post('/newaccesstoken', AuthController.createNewToken);

export default authRoute;
