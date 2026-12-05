import { z } from 'zod';

export const createWorkoutSchema = z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
    exercise: z.string().trim().min(1),
    sets: z.number().int().nonnegative(),
    reps: z.number().int().nonnegative(),
    weight: z.number().nonnegative(),
    variation: z.string().nullable().default(null),
});

export const updateWorkoutSchema = createWorkoutSchema.partial();