import * as service from '../services/stats.service.js';

export async function generateWeekly(req, res) {
    const report = await service.generateWeekly();
    res.json(report);
}