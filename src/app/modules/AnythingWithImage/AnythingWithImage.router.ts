import express, { NextFunction, Request, Response } from 'express';
import { AnythingWithImageToCloudinaryController } from './AnythingWithImage.controller';
import validateRequest from '../../utils/validateRequest';
import { AnythingWithImageValidation } from './AnythingWithImage.validation';
import { upload } from '../../utils/sendImageToCloudinary';

const anythingWithImageToCloudinaryRouter = express.Router();

anythingWithImageToCloudinaryRouter.post(
  '/withimage',
  upload.single('file'),
  (req: Request, res: Response, next: NextFunction) => {
    req.body = JSON.parse(req.body.data);

    next();
  },
  validateRequest(
    AnythingWithImageValidation.anythingWithImageValidationSchema,
  ),
  AnythingWithImageToCloudinaryController.createAnythingWithImage,
);

export default anythingWithImageToCloudinaryRouter;
