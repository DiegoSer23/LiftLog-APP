import { z } from 'zod';

const workoutFields = {
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
  exercise: z.string().trim().min(1),
  sets: z.number().int().nonnegative(),
  reps: z.number().int().nonnegative(),
  weight: z.number().nonnegative(),
  variation: z.string().nullable(),
};

export const createWorkoutSchema = z.object({
  ...workoutFields,
  variation: workoutFields.variation.default(null),
});

export const listQuerySchema = z.object({
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
  exercise: z.string().trim().min(1).optional(),
}).refine((data) => {
  if (data.from === undefined || data.to === undefined) {
    return true;
  }

  return data.from <= data.to;
},
{
  message: "Date from must be older than to date",
  path: ["from"]
}
);

export const updateWorkoutSchema = z.object(workoutFields).partial();