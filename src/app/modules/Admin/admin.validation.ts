import { z } from 'zod';
import { BloodGroup, Gender } from './admin.constant';

const NameCreationValidationSchema = z.object({
  firstName: z
    .string({
      required_error: 'First Name is required',
      invalid_type_error: 'First Name must be a string',
    })
    .regex(
      /^[A-Za-z\s\-.]+$/,
      'First Name can only contain letters, spaces, dashes, hyphens, and dots',
    )
    .min(3, 'First Name must be at least 3 characters long')
    .max(30, 'First Name should be maximum 30 characters long'),
  middleName: z
    .string({
      invalid_type_error: 'Name must be a string',
    })
    .regex(
      /^[A-Za-z\s\-.]+$/,
      'Middle Name can only contain letters, spaces, dashes, hyphens, and dots',
    )
    .min(3, 'Middle Name must be at least 3 characters long')
    .max(30, 'Middle Name should be maximum 30 characters long')
    .optional(),
  lastName: z
    .string({
      required_error: 'Last Name is required',
      invalid_type_error: 'Last Name must be a string',
    })
    .regex(
      /^[A-Za-z\s\-.]+$/,
      'Last Name can only contain letters, spaces, dashes, hyphens, and dots',
    )
    .min(3, 'Last Name must be at least 3 characters long')
    .max(30, 'Last Name should be maximum 30 characters long'),
});

export const createAdminValidationSchema = z.object({
  body: z.object({
    password: z.string().max(20).optional(),
    admin: z.object({
      designation: z
        .string({
          required_error: 'Designation is Required...!!',
          invalid_type_error: 'Designation must be string',
        })
        .min(3, 'Designation must be at least 3 characters')
        .max(30, 'Designation should be maximum 30 characters'),
      name: NameCreationValidationSchema,
      gender: z.enum(['male', 'female', 'others'], {
        errorMap: (issue, ctx) => ({
          message: `Gender must be 'male', 'female', or 'others' but received ${ctx.data}`,
        }),
      }),
      dateOfBirth: z.string().optional(),
      email: z
        .string({
          required_error: 'Email is required',
          invalid_type_error: 'Email must be a string',
        })
        .email({ message: 'Invalid email address' }),
      contactNo: z
        .string({
          required_error: 'Contact No  is required',
          invalid_type_error: 'Contact no must be a string',
        })
        .regex(/^\d+$/, ' Contact number must be a numeric string')
        .length(11, {
          message: 'Contact no Must be exactly 11 characters long',
        }),
      emergencyContactNo: z
        .string({
          required_error: 'Emergency Contact No  is required',
          invalid_type_error: 'EmergencyContact no must be a string',
        })
        .regex(/^\d+$/, 'Emergency Contact number must be a numeric string')
        .length(11, {
          message: 'Emergency Contact no Must be exactly 11 characters long',
        }),
      bloodGroup: z
        .enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], {
          errorMap: (issue, ctx) => ({
            message: `Blood Group must be 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', or 'O-'. But received ${ctx.data}`,
          }),
        })
        .nullable()
        .optional(),
      presentAddress: z
        .string({
          required_error: 'PresentAddress  is required',
          invalid_type_error: 'PresentAddress must be a string',
        })
        .min(3, 'PresentAddress must be at least 3 characters')
        .max(50, 'PresentAddress should be maximum 50 characters'),
      permanentAddress: z
        .string({
          required_error: 'PermanentAddress  is required',
          invalid_type_error: 'PermanentAddress must be a string',
        })
        .min(3, 'PermanentAddress must be at least 3 characters')
        .max(50, 'PermanentAddress should be maximum 50 characters'),
      profileImg: z
        .string({
          invalid_type_error: 'Profile Image must be a string',
        })
        .optional(),
    }),
  }),
});

// Update Admin Zod Validation Schema...............................

const NameUpdateValidationSchema = z.object({
  firstName: z
    .string()
    .regex(/^[A-Za-z\s\-.]+$/)
    .min(3)
    .max(30)
    .optional(),
  middleName: z
    .string()
    .regex(/^[A-Za-z\s\-.]+$/)
    .min(3)
    .max(30)
    .optional(),
  lastName: z
    .string()
    .regex(/^[A-Za-z\s\-.]+$/)
    .min(3)
    .max(30)
    .optional(),
});

export const updateAdminValidationSchema = z.object({
  body: z.object({
    password: z.string().max(20).optional(),
    admin: z.object({
      designation: z.string().min(3).max(30).optional(),
      name: NameUpdateValidationSchema.optional(),
      gender: z
        .enum(['male', 'female', 'others'], {
          errorMap: (issue, ctx) => ({
            message: `Gender must be 'male', 'female', or 'others' but received ${ctx.data}`,
          }),
        })
        .optional(),
      dateOfBirth: z.string().optional(),
      email: z.string().email({ message: 'Invalid email address' }).optional(),
      contactNo: z.string().regex(/^\d+$/).length(11).optional(),
      emergencyContactNo: z.string().regex(/^\d+$/).length(11).optional(),
      bloodGroup: z
        .enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], {
          errorMap: (issue, ctx) => ({
            message: `Blood Group must be 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', or 'O-'. But received ${ctx.data}`,
          }),
        })
        .nullable()
        .optional(),
      presentAddress: z.string().min(3).max(50).optional(),
      permanentAddress: z.string().min(3).max(50).optional(),
      profileImg: z.string().optional(),
    }),
  }),
});

export const AdminValidations = {
  createAdminValidationSchema,
  updateAdminValidationSchema,
};
