import { NextFunction, Request, Response } from 'express';
import { getCatalog } from '../services/catalog.service';
import { AppError } from '../middlewares/error.middleware';

export function getCatalogResource(request: Request, response: Response, next: NextFunction): void {
  try {
    const resource = request.path.split('/')[1];
    const id = typeof request.params.id === 'string' ? request.params.id : undefined;

    if (request.query.season !== undefined && typeof request.query.season !== 'string') {
      throw new AppError('Temporada inválida. Informe somente um ano.', 400);
    }

    response.json(getCatalog(resource, id, request.query.season));
  } catch (error) {
    next(error);
  }
}
