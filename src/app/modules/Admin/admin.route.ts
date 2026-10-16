import express from 'express';

import { AdminControllers } from './admin.controller';

import validateRequest from '../../utils/validateRequest';
import { updateAdminValidationSchema } from './admin.validation';
import auth from '../Auth/Auth.authorization';
import { USER_ROLE } from '../Auth/Auth.constant';

const adminRouter = express.Router();

adminRouter.get(
  '/',
  auth(USER_ROLE.admin, USER_ROLE.superAdmin),
  AdminControllers.getAllAdmins,
);

adminRouter.get(
  '/:_id',
  auth(USER_ROLE.admin, USER_ROLE.superAdmin),
  AdminControllers.getSingleAdmin,
);

adminRouter.patch(
  '/:_id',
  auth(USER_ROLE.admin, USER_ROLE.superAdmin),
  validateRequest(updateAdminValidationSchema),
  AdminControllers.updateAdmin,
);

adminRouter.delete(
  '/:_id',
  auth(USER_ROLE.admin, USER_ROLE.superAdmin),
  AdminControllers.deleteAdmin,
);

export default adminRouter;
