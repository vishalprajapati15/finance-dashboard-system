import { z } from 'zod';

const VALID_CATEGORIES = [
  'salary',
  'freelance',
  'investment',
  'business',
  'food',
  'transport',
  'utilities',
  'healthcare',
  'education',
  'entertainment',
  'shopping',
  'rent',
  'taxes',
  'insurance',
  'other',
];

export const createRecordSchema = z.object({
  amount: z
    .number({
      required_error: 'Amount is required',
      invalid_type_error: 'Amount must be a number',
    })
    .positive('Amount must be positive'),
  type: z.enum(['income', 'expense'], {
    errorMap: () => ({ message: 'Type must be income or expense' }),
  }),
  category: z.enum(VALID_CATEGORIES, {
    errorMap: () => ({
      message: `Category must be one of: ${VALID_CATEGORIES.join(', ')}`,
    }),
  }),
  date: z
    .string({ required_error: 'Date is required' })
    .datetime({ message: 'Date must be a valid ISO 8601 datetime' }),
  notes: z.string().max(500, 'Notes cannot exceed 500 characters').optional(),
});

export const updateRecordSchema = z
  .object({
    amount: z
      .number({ invalid_type_error: 'Amount must be a number' })
      .positive('Amount must be positive')
      .optional(),
    type: z.enum(['income', 'expense']).optional(),
    category: z.enum(VALID_CATEGORIES).optional(),
    date: z
      .string()
      .datetime({ message: 'Date must be a valid ISO 8601 datetime' })
      .optional(),
    notes: z.string().max(500).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const filterQuerySchema = z.object({
  type: z.enum(['income', 'expense']).optional(),
  category: z.enum(VALID_CATEGORIES).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  page: z
    .string()
    .regex(/^\d+$/, 'Page must be a number')
    .transform(Number)
    .optional(),
  limit: z
    .string()
    .regex(/^\d+$/, 'Limit must be a number')
    .transform(Number)
    .optional(),
});
