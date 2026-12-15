import * as repo from '../repositories/workouts.repo.js';
import { HttpError } from '../errors.js';
import { getWeekRange, todayLocal } from '../utils/dates.js';

export async function getWeekly({ week } = {}) {
    const workouts = await repo.loadWorkouts();
    let from, to;
    if (week) {
        ({ from, to } = getWeekRange(week));
    }
    else {
        const today = todayLocal();
        ({ from, to } = getWeekRange(today));
    }
    const rangedWorkouts = workouts.filter((workout) => {
        const workoutDate = workout.date;
        return workoutDate >= from && workoutDate <= to;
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