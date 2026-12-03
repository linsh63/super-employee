import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync } from 'node:fs';
import path from 'node:path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiProxyTarget = env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:8000';
  const demoTokenFile = env.CHAT_DEMO_TOKEN_FILE;
  const chatDemo = env.VITE_CHAT_MODE === 'harness-demo';
  if (chatDemo && !demoTokenFile) {
    throw new Error('CHAT_DEMO_TOKEN_FILE is required for harness-demo');
  }

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },
    server: {
      port: 5173,
      strictPort: false,
      proxy: {
        ...(chatDemo ? {
          '/harness-demo': {
            target: apiProxyTarget,
            changeOrigin: true,
            rewrite: (url: string) => url.replace(/^\/harness-demo/, '/api/v1'),
            bypass(req) {
              const url = req.url ?? '';
              const attach = req.method === 'GET' && /^\/harness-demo\/(?:projects|sources\/[a-f0-9]{32}(?:\/raw)?)$/.test(url);
              const ask = req.method === 'POST' && url === '/harness-demo/qa/ask';
              if ((!attach && !ask) || req.headers['sec-fetch-site'] === 'cross-site') return false;
              try {
                const token = readFileSync(demoTokenFile!, 'utf8').trim();
                if (!token) return false;
                req.headers.authorization = `Bearer ${token}`;
              } catch {
                return false;
              }
            },
          },
        } : {}),
        '/api/v1': {
          target: apiProxyTarget,
          changeOrigin: true,
        },
      },
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
    },
  };
});
