import { deploymentSite } from './scripts/seoOutput.mjs';
import { defineConfig, loadEnv } from 'vite';
import { existsSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

// Adapt the same Node handlers to local Vite. Production routes belong to Vercel.
const localApi = { '/api/contact': ['api/contact.js', 24 * 1024], '/api/chat': ['api/chat.js', 40 * 1024] };

function localApiMiddleware(server) {
  for (const [route, [file, maxBytes]] of Object.entries(localApi)) {
    server.middlewares.use(route, async (req, res) => {
      res.status = code => { res.statusCode = code; return res; };
      res.json = data => {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(data));
      };
      try {
        let body = req.body;
        if (typeof body !== 'string') {
          const chunks = [];
          let bytes = 0;
          for await (const chunk of req) {
            bytes += chunk.length;
            if (bytes > maxBytes) return res.status(413).json({ code: 'size' });
            chunks.push(chunk);
          }
          body = Buffer.concat(chunks).toString('utf8');
        }
        if (Buffer.byteLength(body) > maxBytes) return res.status(413).json({ code: 'size' });
        req.body = body;
        const { default: handler } = await import(pathToFileURL(resolve(file)).href);
        await handler(req, res);
      } catch {
        if (!res.writableEnded) res.status(503).json({ code: 'unavailable' });
      }
    });
  }
}

export default defineConfig(({ mode }) => {
  // Local handlers read server-only settings from .env files, like Vercel does.
  if (mode !== 'test') {
    const env = loadEnv(mode, process.cwd(), '');
    for (const [key, value] of Object.entries(env)) {
      if (!key.startsWith('VITE_')) process.env[key] = value;
    }
  }
  return {
    define: {
      'import.meta.env.VITE_SITE_URL': JSON.stringify(deploymentSite({
        ...loadEnv(mode, process.cwd(), 'VITE_'),
        VERCEL_ENV: process.env.VERCEL_ENV,
      }).origin),
      'import.meta.env.PORTRAIT_MODEL': JSON.stringify(existsSync('public/portrait-v1/modnet.onnx')),
    },
    worker: { format: 'es' },
    plugins: [react(), { name: 'formfit-local-api', configureServer: localApiMiddleware, configurePreviewServer: localApiMiddleware }],
    server: {
      port: 3000,
      host: true,
      strictPort: true,
    },
    preview: {
      port: 3000,
      host: true,
    },
    test: {
      testTimeout: 30000,
      globals: true,
      environment: 'jsdom',
      setupFiles: './tests/setup.js',
      css: true,
    },
  };
});
