import { z } from 'zod';

const LoginValidationSchema = z.object({
  body: z.object({
    email: z
      .string({
        required_error: 'Email is required',
        invalid_type_error: 'Email must be a string',
      })
      .email({ message: 'Invalid email address' }),
    password: z.string({
      required_error: 'User Password is required...!!',
    }),
  }),
});

const ChangePasswordValidationSchema = z.object({
  body: z.object({
    oldPassword: z
      .string({ required_error: 'Old Password is  required...!!' })
      .min(6, 'Old Password must be at least 6 characters'),
    newPassword: z
      .string({ required_error: 'New Password is  required...!!' })
      .min(6, 'New Password must be at least 6 characters'),
  }),
});

const cookieRefreshTokenValidationSchema = z.object({
  cookies: z.object({
    refreshToken: z.string({
      required_error: 'RefreshToken is  required...!!',
    }),
  }),
});


const bodyRefreshTokenValidationSchema = z.object({
  body: z.object({
    refreshToken: z.string({
      required_error: 'RefreshToken is  required...!!',
    }),
  }),
});

const forgetPasswordValidationSchema = z.object({
  body: z.object({
    email: z.string({
      invalid_type_error: 'Invalid Email..!!',
      required_error: 'Email is  required...!!',
    }),
  }),
});

const resetNewPasswordValidationSchema = z.object({
  body: z.object({
    email: z.string({
      invalid_type_error: 'Invalid Email..!!',
      required_error: 'Email is  required...!!',
    }),
    newPassword: z
      .string({
        required_error: 'New Password  is  required...!!',
      })
      .min(6, 'New Password Must be at least 6 characters....!!'),
  }),
});

export const AuthValidation = {
  LoginValidationSchema,
  ChangePasswordValidationSchema,
  cookieRefreshTokenValidationSchema,
  bodyRefreshTokenValidationSchema,
  forgetPasswordValidationSchema,
  resetNewPasswordValidationSchema,
};
