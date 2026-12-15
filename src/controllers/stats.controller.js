import * as service from '../services/stats.service.js';

export async function generateWeekly(req, res) {
    const report = await service.getWeekly({ week: req.validated.week });
    res.json(report);
}