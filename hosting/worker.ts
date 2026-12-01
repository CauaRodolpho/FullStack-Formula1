import assets from 'virtual:apex-assets';
import { AppError } from '../Backend/src/middlewares/error.middleware';
import { cacheService } from '../Backend/src/services/cache.service';
import { f1Service } from '../Backend/src/services/f1.service';
import { historyService } from '../Backend/src/services/history.service';
import { getCatalog } from '../Backend/src/services/catalog.service';

interface EmbeddedAsset {
  body: string;
  contentType: string;
}

const staticFiles = assets as Record<string, EmbeddedAsset>;
const dataLoaders = {
  dashboard: (season: string) => f1Service.getDashboard(season),
  drivers: (season: string) => f1Service.getDriverStandings(season),
  constructors: (season: string) => f1Service.getConstructorStandings(season),
  races: (season: string) => f1Service.getRaces(season),
  statistics: (season: string) => f1Service.getStatistics(season),
};

async function serveApi(url: URL): Promise<Response> {
  const endpoint = url.pathname.slice('/api/v1/'.length);
  const catalogMatch = /^(teams|circuits)(?:\/([^/]+))?$/.exec(endpoint);

  if (catalogMatch) {
    return Response.json(
      getCatalog(catalogMatch[1], catalogMatch[2], url.searchParams.get('season') ?? undefined),
    );
  }

  if (endpoint === 'health') {
    return Response.json({
      status: 'online',
      runtime: 'worker',
      timestamp: new Date().toISOString(),
    });
  }

  const season = url.searchParams.get('season') || 'current';

  if (!/^(current|[12]\d{3})$/.test(season)) {
    return Response.json({ status: 'error', message: 'Temporada inválida.' }, { status: 400 });
  }

  if (endpoint === 'history') {
    const history = await historyService.getHistory(season);
    return Response.json({
      data: history,
      meta: { season: history.season, updatedAt: history.updatedAt },
    });
  }

  if (!Object.hasOwn(dataLoaders, endpoint)) {
    return Response.json({ status: 'error', message: 'Recurso não encontrado.' }, { status: 404 });
  }

  const loadData = dataLoaders[endpoint as keyof typeof dataLoaders];
  const { payload, cached } = await loadData(season);

  return Response.json({
    data: payload,
    meta: {
      season,
      cached,
      updatedAt: cacheService.updatedAt(`${endpoint}:${season}`),
      servedAt: new Date().toISOString(),
    },
  });
}

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (!['GET', 'HEAD'].includes(request.method)) {
      return new Response('Método não permitido.', {
        status: 405,
        headers: { Allow: 'GET, HEAD' },
      });
    }

    if (url.pathname.startsWith('/api/v1/')) {
      try {
        const response = await serveApi(url);
        response.headers.set('Cache-Control', 'no-store');
        return response;
      } catch (error) {
        return Response.json(
          {
            status: 'error',
            message:
              error instanceof AppError ? error.message : 'Não foi possível carregar os dados.',
          },
          {
            status: error instanceof AppError ? error.statusCode : 500,
          },
        );
      }
    }

    const isApplicationRoute =
      /^\/(dashboard|drivers|constructors|races|statistics|settings)?\/?$/.test(url.pathname);
    const filePath = isApplicationRoute ? '/index.csr.html' : url.pathname;
    const asset =
      staticFiles[filePath] ?? (isApplicationRoute ? staticFiles['/index.html'] : undefined);

    if (!asset) {
      return new Response('Página não encontrada.', { status: 404 });
    }

    const headers = {
      'Content-Type': asset.contentType,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': asset.contentType.includes('text/html')
        ? 'no-cache'
        : 'public, max-age=86400',
    };
    const body =
      request.method === 'HEAD'
        ? null
        : Uint8Array.from(atob(asset.body), (character) => character.charCodeAt(0));

    return new Response(body, { headers });
  },
};
