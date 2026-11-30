// import type { AnyZodObject } from 'zod/v3';
import type { ZodType } from 'zod';
import catchAsync from './catchAsync';

const validateRequest = (validationSchema: ZodType) => {
  return catchAsync(async (req, res, next) => {
    await validationSchema.parseAsync({
      body: req.body,
      cookies: req.cookies,
    });
    next();
  });
};

export default validateRequest;
