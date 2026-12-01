import { createServer } from 'node:http';
import { loadWorkouts, saveWorkouts } from './workouts.repo.js';
import { randomUUID } from 'node:crypto';
import { HttpError } from './errors.js';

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
    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const { pathname } = parsedUrl;
    const segments = parsedUrl.pathname.split('/').filter(Boolean);

    if ((pathname.length > 1 && pathname.endsWith('/')) || segments.length > 2) {
      throw new HttpError(404, 'Invalid path');
    }

    if (req.method === 'GET' && segments[0] === 'health') {
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'GET' && segments[0] === 'workouts' && segments[1]) {
      const id = segments[1];

      const workouts = await loadWorkouts();
      const workout = workouts.find((w) => w.id === id);

      if (!workout) {
        throw new HttpError(404, `Workout ${id} not found`);
      }

      return sendJson(res, 200, workout);
    }
  
    if (req.method === 'GET' && segments[0] === 'workouts') {
      const workouts = await loadWorkouts();
      return sendJson(res, 200, workouts);
    }

    if (req.method === 'POST' && segments[0] === 'workouts') {
      const body = await getBody(req);

      if (body === null || typeof body !== 'object' || Array.isArray(body)) {
        throw new HttpError(400, 'Invalid JSON object');
      }

      const { date, exercise, sets, reps, weight } = body;
      if (typeof exercise !== 'string' || !exercise.trim()) {
        throw new HttpError(400, 'Exercise is required');
      }

      if (typeof date !== 'string' || !date.trim()) {
        throw new HttpError(400, 'Date is required');
      }

      for (const [key, val] of Object.entries({ sets, reps, weight })) {
        if (typeof val !== 'number' || val < 0) {
          throw new HttpError(400, `"${key}" must be a non-negative number`);
        }
      }

      const item = { ...body, id: randomUUID() };
      const workouts = await loadWorkouts();
      workouts.push(item);
      await saveWorkouts(workouts);
      return sendJson(res, 201, item);
    }

    if (req.method === 'PATCH' && segments[0] === 'workouts' && segments[1]) {
      const body = await getBody(req);

      if (body === null || typeof body !== 'object' || Array.isArray(body)) {
        throw new HttpError(400, 'Invalid JSON object');
      }

      const { date, exercise, sets, reps, weight } = body;
      if (exercise !== undefined) {
          if (typeof exercise !== 'string' || !exercise.trim()) {
            throw new HttpError(400, 'Exercise is required');
        }
      }
      
      if (date !== undefined) {
        if (typeof date !== 'string' || !date.trim()) {
          throw new HttpError(400, 'Date is required');
        }
      }

      for (const [key, val] of Object.entries({ sets, reps, weight })) {
        if (val !== undefined) {
          if (typeof val !== 'number' || val < 0) {
            throw new HttpError(400, `"${key}" must be a non-negative number`);
          }
        }
      }

      const id = segments[1];

      const workouts = await loadWorkouts();
      const index = workouts.findIndex((w) => w.id === id);
      if (index === -1) throw new HttpError(404, `Workout ${id} not found`);

      workouts[index] = { ...workouts[index], ...body, id };
      await saveWorkouts(workouts);
      return sendJson(res, 200, workouts[index]);
    }

    if (req.method === 'DELETE' && segments[0] === 'workouts' && segments[1]) {
      const id = segments[1];

      const workouts = await loadWorkouts();
      const workout = workouts.find((w) => w.id === id);

      if (!workout) {
        throw new HttpError(404, `Workout ${id} not found`);
      }

      const updatedWorkouts = workouts.filter(workout => workout.id !== id);
      await saveWorkouts(updatedWorkouts);
      res.writeHead(204); res.end();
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