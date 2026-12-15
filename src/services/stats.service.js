import * as repo from '../repositories/workouts.repo.js';
import { HttpError } from '../errors.js';

export async function generateWeekly() {
    const workouts = await repo.loadWorkouts();
    const now = new Date();
    const currentDay = now.getUTCDay() || 7;

    const startWeekDay = new Date(Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() - (currentDay - 1)
    ));
    const fromMondayDate = startWeekDay.toISOString().slice(0, 10);
    const endBoundary = now;
    const rangedWorkouts = workouts.filter((workout) => {
        const workoutDate = new Date(workout.date);
        return workoutDate >= fromMondayDate && workoutDate <= endBoundary;
    });

    const summaryByExercise = rangedWorkouts.reduce((acc, workout) => {
        const rawName = (workout.exercise || '').trim();
        const key = rawName.toLowerCase();

        if (!key) return acc;

        const sets = Number(workout.sets) || 0;
        const repsPerSet = Number(workout.reps) || 0;
        const weight = Number(workout.weight) || 0;
        
        const totalEntryReps = sets * repsPerSet;
        const entryVolume = totalEntryReps * weight;

        if (weight === 0) entryVolume = totalEntryReps;

        if (!acc[key]) {
            acc[key] = {
                exercise: rawName,
                volume: 0,
                sets: 0,
                reps: 0
            };
        }

        acc[key].volume += entryVolume;
        acc[key].sets += sets;
        acc[key].reps += totalEntryReps;

        return acc;
    }, {});

    return summaryByExercise;
}