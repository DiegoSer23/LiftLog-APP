import { Router } from "express";
import * as controller from '../controllers/stats.controller.js';
import { validate } from '../middleware/validate.js';
import { weeklyQuerySchema } from "../schemas/stats.schema.js";

const router = Router();

router.get('/weekly', validate(weeklyQuerySchema, 'query'), controller.generateWeekly);

export default router;