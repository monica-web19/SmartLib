import { z } from 'zod';

export const createBookSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  author: z.string().trim().min(1, 'Author is required'),
  ISBN: z.string().trim().min(5, 'Valid ISBN is required'),
  category: z.string().trim().min(1, 'Category is required'),
  publisher: z.string().trim().optional().default(''),
  publicationYear: z.coerce.number().int().min(1400).max(2100).optional(),
  description: z.string().trim().optional().default(''),
  coverImage: z.string().trim().optional().default(''),
  shelfLocation: z.string().trim().optional().default('Rack A-01'),
  initialCopies: z.coerce.number().int().min(1).max(50).optional().default(1),
});

export const updateBookSchema = createBookSchema.partial().omit({ initialCopies: true });

export const addCopiesSchema = z.object({
  bookId: z.string().trim().optional(),
  count: z.coerce.number().int().min(1, 'At least 1 copy is required').max(50).default(1),
  shelfLocation: z.string().trim().optional(),
});

export const updateCopySchema = z.object({
  status: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .pipe(z.enum(['AVAILABLE', 'ISSUED', 'LOST', 'DAMAGED']))
    .optional(),
  shelfLocation: z.string().trim().min(1).optional(),
});
