import { readFile, writeFile } from 'node:fs/promises';

const DATA_FILE = new URL('../../data/workouts.json', import.meta.url);

export async function loadWorkouts() {
  try {
    return JSON.parse(await readFile(DATA_FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return []; // no file yet = no workouts
    throw err;                            // anything else is a real problem
  }
}

export async function saveWorkouts(workouts) {
  await writeFile(DATA_FILE, JSON.stringify(workouts, null, 2), 'utf8');
}