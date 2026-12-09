import { z } from 'zod';

export const createReservationSchema = z.object({
  bookId: z.string().trim().min(1, 'Book ID is required'),
});

export const updateReservationSchema = z.object({
  status: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .pipe(z.enum(['FULFILLED', 'CANCELLED', 'EXPIRED'])),
});
