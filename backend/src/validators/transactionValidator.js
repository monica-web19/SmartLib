import { z } from 'zod';

export const issueBookSchema = z.object({
  qrCode: z.string().trim().min(1, 'Book copy QR code or copy code is required'),
  studentId: z.string().trim().min(1, 'Student ID is required'),
  dueDays: z.coerce.number().int().min(1).max(90).optional(),
  notes: z.string().trim().max(500).optional().default(''),
});

export const returnBookSchema = z.object({
  qrCode: z.string().trim().min(1, 'Book copy QR code or copy code is required'),
  finePaid: z.boolean().optional().default(false),
  condition: z.enum(['good', 'fair', 'damaged']).optional(),
  notes: z.string().trim().max(500).optional().default(''),
});
