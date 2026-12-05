import { Router } from "express";
import * as controller from '../controllers/workouts.controller.js';
import { validate } from '../middleware/validate.js';
import { createWorkoutSchema, updateWorkoutSchema } from '../schemas/workout.schema.js';

const router = Router();

router.get('/', controller.list);
router.get('/:id', controller.getById);
router.post('/', validate(createWorkoutSchema), controller.create);
router.patch('/:id', validate(updateWorkoutSchema), controller.update);
router.delete('/:id', controller.remove);

export default router;