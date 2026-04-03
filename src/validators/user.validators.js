import { z } from 'zod';

export const updateRoleSchema = z.object({
  role: z.enum(['viewer', 'analyst', 'admin'], {
    errorMap: () => ({
      message: 'Role must be one of: viewer, analyst, admin',
    }),
  }),
});

export const updateStatusSchema = z.object({
  isActive: z.boolean({ required_error: 'isActive must be a boolean' }),
});
