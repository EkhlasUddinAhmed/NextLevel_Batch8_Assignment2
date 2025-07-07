import { z } from 'zod';

// Validation schema for Name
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

// Validation schema for Guardian
const GuardianCreationValidationSchema = z.object({
  fatherName: z
    .string({
      required_error: 'Father Name is required',
      invalid_type_error: 'Father Name must be a string',
    })
    .regex(
      /^[A-Za-z\s\-.]+$/,
      "Father's Name can only contain letters, spaces, dashes, hyphens, and dots",
    )
    .min(3, "Father's Name must be at least 3 characters")
    .max(30, "Father's Name should be maximum 30 characters"),
  fatherOccupation: z
    .string({
      required_error: 'FatherOccupation is required',
      invalid_type_error: 'FatherOccupation must be a string',
    })
    .regex(
      /^[A-Za-z\s\-.]+$/,
      "Father's Occupation can only contain letters, spaces, dashes, hyphens, and dots",
    )
    .min(3, 'Father Occupation must be at least 3 characters'),
  fatherContactNo: z
    .string({
      required_error: "Father's contact No is required",
      invalid_type_error: "Father's contact No must be a string",
    })
    .regex(/^\d+$/, "Father's Contact number must be a numeric string")
    .length(11, {
      message: "Fathers's contact no Must be exactly 11 characters long",
    }),
  motherName: z
    .string({
      required_error: "Mother's name is required",
      invalid_type_error: "Mother's name must be a string",
    })
    .regex(
      /^[A-Za-z\s\-.]+$/,
      "Mother's Name can only contain letters, spaces, dashes, hyphens, and dots",
    )
    .min(3, "Mother's Name must be at least 3 characters long")
    .max(30, "Mother's Name should be maximum 30 characters long"),
  motherOccupation: z
    .string({
      required_error: "Mother's Occupation is required",
      invalid_type_error: "Mother's Occupation must be a string",
    })
    .regex(
      /^[A-Za-z\s\-.]+$/,
      "Mother's occupation can only contain letters, spaces, dashes, hyphens, and dots",
    ),
  motherContactNo: z
    .string()
    .length(11, {
      message: "Fathers's contact no Must be exactly 11 characters long",
    })
    .regex(/^\d+$/, "Mother's Contact number must be a numeric string"),
});

// Validation schema for Local Guardian
const LocalGuardianCreationValidationSchema = z.object({
  guardianName: z
    .string({
      required_error: "Guardian's name  is required",
      invalid_type_error: "Guardian's name must be a string",
    })
    .regex(
      /^[A-Za-z\s\-.]+$/,
      'Local Guardian Name can only contain letters, spaces, dashes, hyphens, and dots',
    )
    .min(3, "Guardian's name must be at least 3 characters")
    .max(30, "Guardian's name should be maximum 30 characters"),
  guardianOccupation: z
    .string({
      invalid_type_error: "Guardian's Occupation must be a string",
    })
    .regex(
      /^[A-Za-z\s\-.]+$/,
      "Guardian's Occupation can only contain letters, spaces, dashes, hyphens, and dots",
    )
    .optional(),
  guardianContactNo: z
    .string({
      required_error: "Guardian's Contact No  is required",
      invalid_type_error: "Guardian's contact no must be a string",
    })
    .regex(/^\d+$/, "Guardian's Contact number must be a numeric string")
    .length(11, {
      message: "Guardian's  contact no Must be exactly 11 characters long",
    }),
});

// Main Student Validation Schema
const StudentCreationValidationSchema = z.object({
  body: z.object({
    password: z.string().optional(),
    student: z.object({
      name: NameCreationValidationSchema, // Nested schema
      gender: z.enum(['male', 'female', 'others'],{
        errorMap: (issue, ctx) => ({ message: `Gender must be 'male', 'female', or 'others' but received ${ctx.data}` }),
      }),
      email: z
        .string({
          required_error: 'Email is required',
          invalid_type_error: 'Email must be a string',
        })
        .email({ message: 'Invalid email address' }),
      profileImage: z.string().optional(),
      dob: z.string({
        required_error: 'Date of Birth   is required',
        invalid_type_error: 'Date of Birth  must be a string',
      }),
      contactNo: z
        .string({
          required_error: 'Contact No  is required',
          invalid_type_error: 'Contact no must be a string',
        })
        .regex(/^\d+$/, "Student's Contact number must be a numeric string")
        .length(11, {
          message: 'Contact no Must be exactly 11 characters long',
        }),
      emergencyContactNo: z
        .string({
          required_error: 'Emergency Contact No  is required',
          invalid_type_error: 'Emergency Contact no must be a string',
        })
        .regex(/^\d+$/, 'Emergency Contact number must be a numeric string')
        .length(11, {
          message: 'Emergency Contact no Must be exactly 11 characters long',
        }),
      BloodGroup: z
        .enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],{
          errorMap: (issue,ctx) => ({ message: `Blood Group must be 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', or 'O-'. But received ${ctx.data}` })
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
      guardian: GuardianCreationValidationSchema,
      localGuardian: LocalGuardianCreationValidationSchema,
      admissionSemester: z.string({
        required_error: 'Admission Semester is Required',
      }),
      academicDepartment: z.string({
        required_error: 'Academic Department is Required',
      }),
    }),
  }),
});

// Zod Validatin Schema for update Student.........................

// Validation schema for Name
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

// Validation schema for Guardian
const GuardianUpdateValidationSchema = z.object({
  fatherName: z
    .string()
    .regex(/^[A-Za-z\s\-.]+$/)
    .min(3)
    .max(30)
    .optional(),
  fatherOccupation: z
    .string()
    .regex(/^[A-Za-z\s\-.]+$/)
    .min(3)
    .optional(),
  fatherContactNo: z.string().regex(/^\d+$/).length(11).optional(),
  motherName: z
    .string()
    .regex(/^[A-Za-z\s\-.]+$/)
    .min(3)
    .max(30)
    .optional(),
  motherOccupation: z
    .string()
    .regex(/^[A-Za-z\s\-.]+$/)
    .optional(),
  motherContactNo: z.string().regex(/^\d+$/).length(11).optional(),
});

// Validation schema for Local Guardian
const LocalGuardianUpdateValidationSchema = z.object({
  guardianName: z
    .string()
    .regex(/^[A-Za-z\s\-.]+$/)
    .min(3)
    .max(30)
    .optional(),
  guardianOccupation: z
    .string()
    .regex(/^[A-Za-z\s\-.]+$/)
    .optional(),
  guardianContactNo: z.string().regex(/^\d+$/).length(11).optional(),
});

// Main Student Validation Schema for Update
const StudentUpdateValidationSchema = z.object({
  body: z.object({
    password: z.string().optional(),
    student: z.object({
      name: NameUpdateValidationSchema.optional(),
      gender: z.enum(['male', 'female', 'others']).optional(),
      email: z.string().email().optional(),
      profileImage: z.string().optional(),
      dob: z.string().optional(),
      contactNo: z.string().regex(/^\d+$/).length(11).optional(),
      emergencyContactNo: z.string().regex(/^\d+$/).length(11).optional(),
      BloodGroup: z
        .enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'])
        .nullable()
        .optional(),
      presentAddress: z.string().min(3).max(50).optional(),
      permanentAddress: z.string().min(3).max(50).optional(),
      guardian: GuardianUpdateValidationSchema.optional(),
      localGuardian: LocalGuardianUpdateValidationSchema.optional(),
      admissionSemester: z.string().optional(),
      academicDepartment: z.string().optional(),
    }),
  }),
});

export const StudentValidations = {
  StudentCreationValidationSchema,
  StudentUpdateValidationSchema,
};
