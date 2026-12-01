import { cacheService } from '../services/cache.service';
import { NextFunction, Request, Response } from 'express';
import { f1Service } from '../services/f1.service';

export async function getConstructors(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const season = typeof req.query.season === 'string' ? req.query.season : 'current';
    if (!/^(current|[12]\d{3})$/.test(season)) {
      res.status(400).json({
        status: 'error',
        message: 'Temporada inválida. Use current ou um ano com quatro dígitos.',
      });
      return;
    }
    const { payload, cached } = await f1Service.getConstructorStandings(season);

    res.json({
      data: payload,
      meta: {
        season,
        cached,
        updatedAt: cacheService.updatedAt(`constructors:${season}`),
        servedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
}
