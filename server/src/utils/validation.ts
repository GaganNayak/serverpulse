import { z } from 'zod';

export const loginSchema = z.object({
    username: z.string().min(1, 'Username is required'),
    password: z.string().min(1, 'Password is required'),
});

export const createServerSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    host: z.string().min(1, 'Host/IP is required'),
    environment: z.enum(['Production', 'Staging', 'Dev']),
    monitoringEnabled: z.boolean().optional().default(true),
});

export const updateServerSchema = createServerSchema.partial();
