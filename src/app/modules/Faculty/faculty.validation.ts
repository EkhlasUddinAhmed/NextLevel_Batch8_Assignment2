import { z } from 'zod';
import { BloodGroup, Gender } from './faculty.constant';

const createUserNameValidationSchema = z.object({
  firstName: z
    .string()
    .min(1)
    .max(20)
    .refine((value) => /^[A-Z]/.test(value), {
      message: 'First Name must start with a capital letter',
    }),
  middleName: z.string(),
  lastName: z.string(),
});

export const createFacultyValidationSchema = z.object({
  body: z.object({
    password: z.string().max(20).optional(),
    faculty: z.object({
      designation: z.string({
        required_error: 'Designation is Required',
        invalid_type_error: 'Designation Must be String',
      }),
      name: createUserNameValidationSchema,
      gender: z.enum([...Gender] as [string, ...string[]]),
      dateOfBirth: z.string().optional(),
      email: z
        .string({
          required_error: 'Email is Required',
          invalid_type_error: 'Email Must be String',
        })
        .email(),
      contactNo: z.string({
        required_error: 'Contact No is Required',
        invalid_type_error: 'Contact Number Must be String',
      }),
      emergencyContactNo: z.string({
        required_error: 'Emergency Contact No is Required',
        invalid_type_error: 'Emergency Contact Number Must be String',
      }),
      bloogGroup: z.enum([...BloodGroup] as [string, ...string[]]),
      presentAddress: z.string({
        required_error: 'Present Address is Required',
        invalid_type_error: 'Present Address Must be String',
      }),
      permanentAddress: z.string({
        required_error: 'Permanent Address is Required',
        invalid_type_error: 'Permanent Address Must be String',
      }),
      academicDepartment: z.string(),
      // profileImg: z.string(),
    }),
  }),
});

const updateUserNameValidationSchema = z.object({
  firstName: z.string().min(1).max(20).optional(),
  middleName: z.string().optional(),
  lastName: z.string().optional(),
});

export const updateFacultyValidationSchema = z.object({
  body: z.object({
    faculty: z.object({
      designation: z.string().optional(),
      name: updateUserNameValidationSchema.optional(),
      gender: z.enum([...Gender] as [string, ...string[]]).optional(),
      dateOfBirth: z.string().optional(),
      email: z.string().email().optional(),
      contactNo: z.string().optional(),
      emergencyContactNo: z.string().optional(),
      bloogGroup: z.enum([...BloodGroup] as [string, ...string[]]).optional(),
      presentAddress: z.string().optional(),
      permanentAddress: z.string().optional(),
      // profileImg: z.string().optional(),
      academicDepartment: z.string().optional(),
    }),
  }),
});

export const FacultyValidations = {
  createFacultyValidationSchema,
  updateFacultyValidationSchema,
};
