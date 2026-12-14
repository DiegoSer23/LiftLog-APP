import { Router } from "express";
import * as controller from '../controllers/stats.controller.js';

const router = Router();

router.get('/weekly', validateQuery(weeklyQuerySchema), controller.generateWeekly);

export default router;