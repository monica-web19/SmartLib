import { z } from 'zod';

export const registerStudentSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120),
  email: z.string().trim().email('Valid college email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  studentId: z.string().trim().min(3, 'Student ID is required').max(30),
  department: z.string().trim().min(2, 'Department is required').max(100),
  academicYear: z.string().trim().max(40).optional().default('1st Year'),
  contactNumber: z.string().trim().max(25).optional().default(''),
});

export const registerLibrarianSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120),
  email: z.string().trim().email('Valid official email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  employeeId: z.string().trim().min(3, 'Employee ID is required').max(30),
  contactNumber: z.string().trim().min(6, 'Contact number is required').max(25),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
  identifier: z.string().trim().optional(),
  studentId: z.string().trim().optional(),
  employeeId: z.string().trim().optional(),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  contactNumber: z.string().trim().max(25).optional(),
  department: z.string().trim().max(100).optional(),
  academicYear: z.string().trim().max(40).optional(),
});
