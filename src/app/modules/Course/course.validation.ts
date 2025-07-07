import { z } from 'zod';

const PreRequisiteCourseValidationSchema = z.object({
  course: z.string(),
  isDeleted: z.boolean().optional(),
});

const createCourseValidationSchema = z.object({
  body: z.object({
    title: z.string(),
    prefix: z.string(),
    code: z.number(),
    credits: z.number(),
    preRequisiteCourses: z.array(PreRequisiteCourseValidationSchema).optional(),
    isDeleted: z.boolean().optional(),
  }),
});

const updatePreRequisiteCourseValidationSchema = z.object({
  course: z.string(),
  isDeleted: z.boolean().optional(),
});

const updateCourseValidationSchema = z.object({
  body: z.object({
    title: z.string().optional(),
    prefix: z.string().optional(),
    code: z.number().optional(),
    credits: z.number().optional(),
    preRequisiteCourses: z
      .array(updatePreRequisiteCourseValidationSchema)
      .optional(),
    isDeleted: z.boolean().optional(),
  }),
});

const facultiesWithCourseValidationSchema = z.object({
  body: z.object({
    faculties: z.array(z.string()),
  }),
});

// Course Faculty Zod Validation Schema.......................

const CourseTeacherValidationSchema = z.object({
  facultyId: z.string({
    required_error: 'Faculty ID is required',
    invalid_type_error: 'Faculty ID must be a valid ObjectId string',
  }),
  isAdded: z.boolean(),
});

export const CourseFacultyValidationSchema = z.object({
  body: z.object({
    course: z
      .string({
        invalid_type_error: 'Course ID must be a valid ObjectId string',
      })
      .optional(),
    faculties: z.array(CourseTeacherValidationSchema),
  }),
});

export const CourseValidations = {
  createCourseValidationSchema,
  updateCourseValidationSchema,
  facultiesWithCourseValidationSchema,
  CourseFacultyValidationSchema,
};
