import { z } from 'zod';

export const createAdminValidationSchema = z.object({
  body: z.object({
    password: z.string().optional(),
    admin: z.object({
      name: z.string({
        required_error: 'Name is required',
        invalid_type_error: 'Name must be a string',
      }),
      email: z
        .string({
          required_error: 'Email is required',
          invalid_type_error: 'Email must be a string',
        })
        .email({ message: 'Invalid email address' }),
      profileImage: z.string().optional(),

      contactNo: z
        .string({
          required_error: 'Contact number is required',
          invalid_type_error: 'Contact number must be a string',
        })
        .regex(
          /^(01|8801|\+8801)[3-9]\d{8}$/,
          'Must be a valid Bangladeshi mobile number',
        ),
      presentAddress: z
        .string({
          required_error: 'PresentAddress  is required',
          invalid_type_error: 'PresentAddress must be a string',
        })
        .min(3, 'PresentAddress must be at least 3 characters')
        .max(50, 'PresentAddress should be maximum 50 characters')
        .optional(),
    }),
  }),
});

// Update Admin Zod Validation Schema...............................

export const updateAdminValidationSchema = z.object({
  body: z.object({
    student: z.object({
      name: z
        .string()
        .min(1, 'Name cannot be empty')
        .max(50, 'Name must be at most 50 characters')
        .optional(),

      email: z.string().email({ message: 'Invalid email address' }).optional(),

      profileImage: z.string().optional(),

      contactNo: z
        .string()
        .regex(
          /^(01|8801|\+8801)[3-9]\d{8}$/,
          'Must be a valid Bangladeshi mobile number',
        )
        .optional(),

      presentAddress: z
        .string()
        .min(3, 'Present address must be at least 3 characters')
        .max(50, 'Present address must be at most 50 characters')
        .optional(),
    }),
  }),
});

export const AdminValidations = {
  createAdminValidationSchema,
  updateAdminValidationSchema,
};
