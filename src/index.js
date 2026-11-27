import { createServer } from 'node:http';
import { loadWorkouts, saveWorkouts } from './workouts.repo.js';
import { writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { HttpError } from './errors.js';

const DATA_FILE = new URL('../data/workouts.json', import.meta.url);
const hostname = '127.0.0.1';
const port = 3000;

function getBody(req) {
  return new Promise((resolve, reject) => {

    const chunks = [];

    req.on('data', (chunk) => {
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const rawBody = Buffer.concat(chunks).toString('utf8');
        const jsonObject = JSON.parse(rawBody);

        resolve(jsonObject);
      } catch (err) {
        reject(new HttpError(400, 'Invalid JSON'))
      }
    });

    req.on('error', (err) => reject(err)); // ← new: connection problems
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

const server = createServer(async (req, res) => {
  try {
    if (req.method === 'GET' && req.url === '/health') {
      return sendJson(res, 200, { ok: true });
    }
  
    if (req.method === 'GET' && req.url === '/workouts') {
      const workouts = await loadWorkouts();
      return sendJson(res, 200, workouts);
    }

    if (req.method === 'POST' && req.url === '/workouts') {
      const newWorkout = await getBody(req);

      if (newWorkout === null || typeof newWorkout !== 'object' || Array.isArray(newWorkout)) {
        throw new HttpError(400, 'Invalid JSON object');
      }

      if (!('sets' in newWorkout) || !('reps' in newWorkout)) {
        throw new HttpError(400, '"reps" and or "sets" fields are required');
      }

      const item = { ...newWorkout, id: randomUUID() };
      const workouts = await loadWorkouts();
      workouts.push(item);
      await saveWorkouts(workouts);
      return sendJson(res, 201, item);
    }

    return sendJson(res, 404, { error: 'No resource found' });
  } catch (err) {
    const status = err.status ?? 500;
    if (status === 500) console.error(err);
    sendJson(res, status, { error: status === 500 ? 'Something went wrong' : err.message });
  }
});

server.listen(port, hostname, () => {
  console.log(`Server running at http://${hostname}:${port}/`);
});