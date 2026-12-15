import { z } from 'zod';

const summaryFields = {
    from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
    to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
    summary: z.array(
        z.object({
            exercise: z.string().trim().min(1),
            volume: z.number().int().nonnegative(),
            sets: z.number().int().nonnegative(),
            reps: z.number().int().nonnegative(),
        })
    )
}

export const weeklyQuerySchema = z.object({
    ...summaryFields,
    variation: summaryFields.variation.default(null),
});