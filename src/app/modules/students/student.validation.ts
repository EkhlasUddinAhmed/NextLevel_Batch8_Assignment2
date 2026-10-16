import { z } from 'zod';

// Main Student Validation Schema
const StudentCreationValidationSchema = z.object({
  body: z.object({
    password: z.string().optional(),
    student: z.object({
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

      phone: z
        .string({
          required_error: 'Phone number is required',
          invalid_type_error: 'Phone number must be a string',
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

// Zod Validatin Schema for update Student.........................

// Main Student Validation Schema for Update

const StudentUpdateValidationSchema = z.object({
  body: z.object({
    student: z.object({
      name: z
        .string()
        .min(1, 'Name cannot be empty')
        .max(50, 'Name must be at most 50 characters')
        .optional(),

      email: z.string().email({ message: 'Invalid email address' }).optional(),

      profileImage: z.string().optional(),

      phone: z
        .string()
        .regex(
          /^(01|8801|\+8801)[3-9]\d{8}$/,
          'Must be a valid Bangladeshi Mobile number',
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

export const StudentValidations = {
  StudentCreationValidationSchema,
  StudentUpdateValidationSchema,
};
