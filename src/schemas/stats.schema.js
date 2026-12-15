import { z } from 'zod';

export const weeklyQuerySchema = z.object({
    week: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD').optional(),
});