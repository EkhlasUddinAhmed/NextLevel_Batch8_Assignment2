// validations/anythingWithImage.validation.js
import { z } from 'zod';

const anythingWithImageValidationSchema = z.object({
  body: z.object({
    name: z
      .string({
        required_error: 'Name is required',
      })
      .min(3, 'Name must be at least 3 characters')
      .max(50, 'Name cannot exceed 50 characters')
      .trim()
      .regex(
        /^[A-Z][a-zA-Z]+(?:[\s.\-][a-zA-Z]+)*$/,
        'Name must start with capital letter and contain only letters, spaces, dots, hyphens',
      ),
    // image: z.string(),
    description: z
      .string({
        required_error: 'Description is required',
      })
      .min(1, 'Description cannot be empty')
      .trim(),

    category: z.enum(['surgical', 'non-surgical', 'diagnostic'], {
      required_error: 'Category is required',
      invalid_type_error:
        'Category must be surgical, non-surgical, or diagnostic',
    }),

    status: z.enum(['active', 'inactive'], {
      required_error: 'Status is required',
      invalid_type_error: 'Status must be active or inactive',
    }),

    // cloudinaryPublicId: z.string(),
  }),
});

const updateAnythingWithImageValidationSchema = z.object({
  name: z
    .string()
    .min(3, 'Name must be at least 3 characters')
    .max(50, 'Name cannot exceed 50 characters')
    .trim()
    .regex(
      /^[A-Z][a-zA-Z]+(?:[\s.\-][a-zA-Z]+)*$/,
      'Name must start with capital letter and contain only letters, spaces, dots, hyphens',
    )
    .optional(),

  description: z
    .string()
    .min(1, 'Description cannot be empty')
    .trim()
    .optional(),

  category: z
    .enum(['surgical', 'non-surgical', 'diagnostic'], {
      message: 'Category must be surgical, non-surgical, or diagnostic',
    })
    .optional(),

  status: z
    .enum(['active', 'inactive'], {
      message: 'Status must be active or inactive',
    })
    .optional(),
});

export const AnythingWithImageValidation = {
  anythingWithImageValidationSchema,
  updateAnythingWithImageValidationSchema,
};
