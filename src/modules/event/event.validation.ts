import { z } from 'zod';

export const createEventValidation = z.object({
  body: z.object({
    title: z
      .string()
      .trim()
      .min(1, 'Title is required')
      .max(255, 'Title cannot exceed 255 characters'),

    description: z.string().trim().min(1, 'Description is required'),

    category: z
      .string()
      .trim()
      .min(1, 'Category is required')
      .max(50, 'Category cannot exceed 50 characters'),

    date: z.iso.datetime({
      error: 'Invalid date format. Use ISO 8601 format.',
    }),

    location: z.string().trim().min(1, 'Location is required'),

    total_seats: z
      .number()
      .int('Total seats must be an integer')
      .positive('Total seats must be greater than 0'),

    price: z
      .number()
      .nonnegative('Price cannot be negative')
      .refine(
        (value) => Number.isFinite(value) && Number.isInteger(value * 100),
        'Price must have at most 2 decimal places',
      ),
  }),
});

export const updateEventValidation = z.object({
  body: z
    .object({
      title: z
        .string()
        .trim()
        .min(1, 'Title cannot be empty')
        .max(255, 'Title cannot exceed 255 characters')
        .optional(),

      description: z
        .string()
        .trim()
        .min(1, 'Description cannot be empty')
        .optional(),

      category: z
        .string()
        .trim()
        .min(1, 'Category cannot be empty')
        .max(50, 'Category cannot exceed 50 characters')
        .optional(),

      date: z.iso
        .datetime({
          error: 'Invalid date format. Use ISO 8601 format.',
        })
        .optional(),

      location: z.string().trim().min(1, 'Location cannot be empty').optional(),

      total_seats: z
        .number()
        .int('Total seats must be an integer')
        .positive('Total seats must be greater than 0')
        .optional(),

      price: z
        .number()
        .nonnegative('Price cannot be negative')
        .refine(
          (value) => Number.isFinite(value) && Number.isInteger(value * 100),
          'Price must have at most 2 decimal places',
        )
        .optional(),
    })
    .refine(
      (data) => Object.keys(data).length > 0,
      'At least one field is required to update',
    ),
});

export const EventValidation = {
  createEventValidation,
  updateEventValidation,
};
