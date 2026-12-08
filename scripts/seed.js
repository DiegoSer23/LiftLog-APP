import { randomUUID } from 'node:crypto';
import { saveWorkouts } from '../src/repositories/workouts.repo.js';

const today = new Date().toISOString().slice(0, 10);

const data = [
  { exercise: 'Weighted Pullups', sets: 2, reps: 6, weight: 30, variation: null },
  { exercise: 'Handstand Pushups', sets: 2, reps: 8, weight: 0, variation: 'Freestanding' },
  { exercise: 'Front Lever Rows', sets: 2, reps: 8, weight: 0, variation: 'Advanced Tuck' },
  { exercise: 'Inclined Bench Press', sets: 2, reps: 7, weight: 65, variation: null },
  { exercise: 'Inclined Bicep Curls', sets: 2, reps: 5, weight: 18, variation: null },
].map((w) => ({ id: randomUUID(), date: today, ...w }));

await saveWorkouts(data);
console.log(`Seeded ${data.length} workouts`);