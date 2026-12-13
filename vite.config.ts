import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from 'vite';

const MAX_BODY_BYTES = 15 * 1024 * 1024;

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? (JSON.parse(raw) as unknown) : {});
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function handleAnalyzeDevRequest(
  server: ViteDevServer,
  req: IncomingMessage,
  res: ServerResponse,
  serverEnvKey: string | undefined,
): Promise<void> {
  try {
    const body = await readJsonBody(req);
    const mod = (await server.ssrLoadModule('/src/utils/analyzeServerHandler.ts')) as {
      processAnalyzeRequest: (p: {
        ip: string;
        body: unknown;
        headerKey?: string;
        serverEnvKey?: string;
      }) => Promise<{ status: number; payload: Record<string, unknown> }>;
    };
    const rawHeader = req.headers['x-gemini-api-key'];
    const headerKey = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;
    const outcome = await mod.processAnalyzeRequest({
      ip: req.socket.remoteAddress ?? 'local-dev',
      body,
      headerKey,
      serverEnvKey,
    });
    sendJson(res, outcome.status, outcome.payload);
  } catch (err) {
    const tooBig = err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE';
    sendJson(res, tooBig ? 413 : 400, {
      error: tooBig ? 'PAYLOAD_TOO_LARGE' : 'INVALID_JSON',
      message: tooBig ? 'Attachment exceeds 15 MB limit.' : 'Invalid JSON request.',
    });
  }
}

function localApiMiddleware(serverEnvKey: string | undefined): Plugin {
  return {
    name: 'lifebridge-local-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlPath = req.url?.split('?')[0];
        if (urlPath === '/api/health' && req.method === 'GET') {
          sendJson(res, 200, { ok: true, serverKeyConfigured: Boolean(serverEnvKey?.trim()) });
          return;
        }
        if (urlPath === '/api/analyze' && req.method === 'POST') {
          void handleAnalyzeDevRequest(server, req, res, serverEnvKey);
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const serverKey = env.GEMINI_API_KEY || env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
  return {
    plugins: [react(), tailwindcss(), localApiMiddleware(serverKey)],
    build: {
      sourcemap: false,
      target: 'es2022',
    },
  };
});
