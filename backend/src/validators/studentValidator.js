import { z } from 'zod';

export const createStudentSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters'),
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  studentId: z.string().trim().min(3, 'Student ID is required'),
  department: z.string().trim().optional().default('General'),
  academicYear: z.string().trim().optional().default('1st Year'),
  contactNumber: z.string().trim().optional().default(''),
  accountStatus: z.enum(['ACTIVE', 'PENDING', 'SUSPENDED']).optional().default('ACTIVE'),
});

export const updateStudentSchema = z.object({
  fullName: z.string().trim().min(2).optional(),
  department: z.string().trim().optional(),
  academicYear: z.string().trim().optional(),
  contactNumber: z.string().trim().optional(),
  accountStatus: z.enum(['ACTIVE', 'PENDING', 'SUSPENDED']).optional(),
});
