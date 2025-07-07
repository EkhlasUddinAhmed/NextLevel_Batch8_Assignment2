import express from 'express';

import { AdminControllers } from './admin.controller';

import validateRequest from '../../utils/validateRequest';
import { updateAdminValidationSchema } from './admin.validation';

const adminRouter = express.Router();

adminRouter.get('/', AdminControllers.getAllAdmins);

adminRouter.get('/:_id', AdminControllers.getSingleAdmin);

adminRouter.patch(
  '/:_id',

  validateRequest(updateAdminValidationSchema),
  AdminControllers.updateAdmin,
);

adminRouter.delete('/:_id', AdminControllers.deleteAdmin);

export default adminRouter;
