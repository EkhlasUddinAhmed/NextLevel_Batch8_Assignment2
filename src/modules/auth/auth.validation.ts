import { z } from 'zod';

const userCreationValidation = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').max(255),
    email: z
      .string()
      .min(1, 'Email is required')
      .email('Invalid email address')
      .max(255, 'Email must not exceed 255 characters'),

    password: z.string().min(8, 'Password must be at least 8 characters'),

    role: z.enum(['attendee', 'organizer']).default('attendee'),
  }),
});

const LoginValidation = z.object({
  body: z.object({
    email: z
      .string()
      .trim()
      .min(1, 'Email is required')
      .email('Invalid email address')
      .max(255, 'Email must not exceed 255 characters'),

    password: z.string().min(1, 'Password is required'),
  }),
});

export default LoginValidation;

export const UserValidation = {
  userCreationValidation,
  LoginValidation,
};
