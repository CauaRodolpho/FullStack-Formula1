import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

// Este gateway atende a execução pelo servidor Angular; a Vercel usa api/index.js.
app.use('/api/v1', async (req, res) => {
  try {
    const origin = process.env['API_ORIGIN'] || 'http://localhost:3333';
    const response = await fetch(`${origin}/api/v1${req.url}`, {
      signal: AbortSignal.timeout(15000),
    });
    res
      .status(response.status)
      .type('application/json')
      .send(await response.text());
  } catch {
    res.status(503).json({ status: 'error', message: 'API temporariamente indisponível.' });
  }
});

app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);
