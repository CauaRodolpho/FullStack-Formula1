import { NextFunction, Request, Response } from 'express';
import { historyService } from '../services/history.service';
import { cacheService } from '../services/cache.service';

export async function getHistory(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const season = typeof request.query.season === 'string' ? request.query.season : 'current';

    if (!/^(current|[12]\d{3})$/.test(season)) {
      response.status(400).json({ status: 'error', message: 'Temporada inválida.' });
      return;
    }

    const cached = cacheService.get(`history:${season}`) !== null;
    const history = await historyService.getHistory(season);
    response.json({
      data: history,
      meta: {
        season: history.season,
        cached,
        updatedAt: history.updatedAt,
        servedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
}
