import { z } from 'zod';

const passwordSchema = z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .regex(/[a-zA-Z]/, 'Password must contain at least one letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^a-zA-Z0-9]/, 'Password must contain at least one special character');

export const loginSchema = z.object({
    identifier: z.string().min(1, 'Email or username is required'),
    password: z.string().min(1, 'Password is required'),
});

export const signupSchema = z.object({
    name: z.string().min(1, 'Name is required').optional(),
    username: z.string().min(3, 'Username must be at least 3 characters long'),
    email: z.string().email('Invalid email address'),
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

export const createServerSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    host: z.string().min(1, 'Host/IP is required'),
    environment: z.enum(['Production', 'Staging', 'Dev']),
    monitoringEnabled: z.boolean().optional().default(true),
});

export const updateServerSchema = createServerSchema.partial();

export const assignIpSchema = z.object({
    employeeId: z.string().min(1, 'Employee ID is required'),
    employeeName: z.string().min(1, 'Employee Name is required'),
    assetType: z.enum(['Laptop', 'Desktop', 'Server', 'Monitor', 'Keyboard', 'Mouse', 'Other']),
    ipAddress: z.string().regex(/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/, 'Invalid IP address'),
});
