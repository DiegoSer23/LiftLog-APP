import * as repo from '../repositories/workouts.repo.js';
import { randomUUID } from 'node:crypto';
import { HttpError } from '../errors.js';

export async function getById(id) {
    const workouts = await repo.loadWorkouts();
    const workout = workouts.find((w) => w.id === id);
    if (!workout) throw new HttpError(404, `Workout ${id} not found`);
    return workout;
}

export async function list() {
    const workouts = await repo.loadWorkouts();
    return workouts;
}

export async function create(body) {
    const workouts = await repo.loadWorkouts();
    const workout = { ...body, id: randomUUID() };

    workouts.push(workout);
    await repo.saveWorkouts(workouts);
    return workouts;
}

export async function update(id, body) {
    const workouts = await repo.loadWorkouts();
    const index = workouts.findIndex((w) => w.id === id);

    if (index === -1) throw new HttpError(404, `Workout ${id} not found`);

    workouts[index] = { ...workouts[index], ...body, id };
    await repo.saveWorkouts(workouts);
    return workouts[index];
}

export async function remove(id) {
    const workouts = await repo.loadWorkouts();
    const workout = workouts.find((w) => w.id === id);

    if (!workout) throw new HttpError(404, `Workout ${id} not found`);

    const updateWorkouts = workouts.filter(workout => workout.id !== id);
    await repo.saveWorkouts(updateWorkouts);
    return updateWorkouts;
}