import express from 'express';
import validateRequest from '../../utils/validateRequest';
import { AuthValidation } from './Auth.validation';
import { AuthController } from './Auth.controller';
import auth from './Auth.authorization';
import { USER_ROLE } from './Auth.constant';

const authRouter = express.Router();

authRouter.post('/login', AuthController.logInUser);

authRouter.post(
  '/change-password',
  auth(USER_ROLE.admin, USER_ROLE.superAdmin, USER_ROLE.student),
  validateRequest(AuthValidation.ChangePasswordValidationSchema),
  AuthController.changePassword,
);

authRouter.post(
  '/cookie-refresh-token',
  validateRequest(AuthValidation.cookieRefreshTokenValidationSchema),
  AuthController.createNewAccessTokenBYCookieRefreshToken,
);

authRouter.post(
  '/body-refresh-token',
  validateRequest(AuthValidation.bodyRefreshTokenValidationSchema),
  AuthController.createNewAccessTokenBYBodyRefreshToken,
);

authRouter.post(
  '/forget-password',
  validateRequest(AuthValidation.forgetPasswordValidationSchema),
  AuthController.forgetPassword,
);
authRouter.post(
  '/reset-password',
  validateRequest(AuthValidation.resetNewPasswordValidationSchema),
  AuthController.resetNewPassword,
);

export default authRouter;
