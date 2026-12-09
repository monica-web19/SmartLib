import { z } from 'zod';

export const updateSettingsSchema = z.object({
  libraryName: z.string().trim().min(2).max(120).optional(),
  borrowingPeriodDays: z.coerce.number().int().min(1).max(90).optional(),
  maximumBooksPerStudent: z.coerce.number().int().min(1).max(20).optional(),
  dailyFine: z.coerce.number().min(0).max(1000).optional(),
  reservationEnabled: z.boolean().optional(),
  gracePeriodDays: z.coerce.number().int().min(0).max(14).optional(),
});
