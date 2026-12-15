import * as service from '../services/workouts.service.js';

export async function getById(req, res) {
    const workout = await service.getById(req.params.id);
    res.json(workout);
}

export async function list(req, res) {
    const workouts = await service.list({ from: req.validated.from, to: req.validated.to, exercise: req.validated.exercise});
    res.json(workouts);
}

export async function create(req, res) {
    const workout = await service.create(req.validated.body);
    res.status(201).json(workout);
}

export async function update(req, res) {
    const workout = await service.update(req.params.id, req.validated.body);
    res.json(workout);
}

export async function remove(req, res) {
    await service.remove(req.params.id);
    res.status(204).end();
}