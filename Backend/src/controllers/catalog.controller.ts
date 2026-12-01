import { NextFunction, Request, Response } from 'express';
import { getCatalog } from '../services/catalog.service';

export function getCatalogResource(request: Request, response: Response, next: NextFunction): void {
  try {
    const resource = request.path.split('/')[1];
    const id = typeof request.params.id === 'string' ? request.params.id : undefined;
    response.json(getCatalog(resource, id));
  } catch (error) {
    next(error);
  }
}
