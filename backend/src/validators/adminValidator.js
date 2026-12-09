import { z } from 'zod';

export const librarianStatusSchema = z.object({
  status: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .pipe(z.enum(['APPROVED', 'ACTIVE', 'REJECTED'])),
});
