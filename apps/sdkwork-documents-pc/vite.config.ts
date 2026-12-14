import { resolveViteEnvironment, resolveLucideReactEntry } from '../../../sdkwork-specs/tools/vite-runtime-profile.mjs';
import { resolveBrowserDistOutDir } from '../../../sdkwork-specs/tools/browser-dist-layout.mjs';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { createSdkworkCredentialEntryBootstrapVitePlugin } from '@sdkwork/iam-credential-entry/vite';

const RUNTIME_ENV_SCRIPT_PATH = '/runtime-env.js';
const HTML_MODULE_SCRIPT_PATTERN =
  /<script\b(?=[^>]*\btype=["']module["'])(?=[^>]*\bsrc=["'][^"']+["'])[^>]*><\/script>/i;

/**
 * Fields of the deploy-time browser runtime document
 * (apps/<app>/public/runtime-env.json — ENVIRONMENT_SPEC.md §5.1.0.1) merged
 * into the emitted script for a *built* bundle. The dotenv surface is a dev
 * convenience; the runtime document is materialized by the canonical build
 * runner immediately before Vite runs and is the deploy-time authority.
 */
const BROWSER_RUNTIME_ENV_DOCUMENT_FILE = 'runtime-env.json';
const BROWSER_RUNTIME_ENV_DOCUMENT_URL_FIELDS = {
  VITE_SDKWORK_DOCUMENTS_APP_API_BASE_URL: 'appApiBaseUrl',
  VITE_SDKWORK_DOCUMENTS_BACKEND_API_BASE_URL: 'backendApiBaseUrl',
  VITE_SDKWORK_DOCUMENTS_OPEN_API_BASE_URL: 'openApiBaseUrl',
} as const;

/** Fold a ';'-joined multi-origin list to its registered primary origin. */
function primaryBrowserRuntimeOrigin(value: unknown): string | undefined {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed) {
    return undefined;
  }
  return trimmed.split(';')[0]?.trim() || undefined;
}

function readBrowserRuntimeEnvDocumentOverrides(configDir: string): Record<string, string> {
  const documentPath = path.join(configDir, 'public', BROWSER_RUNTIME_ENV_DOCUMENT_FILE);
  if (!fs.existsSync(documentPath)) {
    return {};
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(fs.readFileSync(documentPath, 'utf8'));
  } catch {
    return {};
  }
  if (!parsed || typeof parsed !== 'object') {
    return {};
  }

  const document = parsed as Record<string, unknown>;
  const overrides: Record<string, string> = {};
  for (const [targetKey, documentField] of Object.entries(BROWSER_RUNTIME_ENV_DOCUMENT_URL_FIELDS)) {
    const value = primaryBrowserRuntimeOrigin(document[documentField]);
    if (value) {
      overrides[targetKey] = value;
    }
  }
  return overrides;
}

function documentsRuntimeEnvPlugin(configDir: string = process.cwd()): Plugin {
  return {
    name: 'documents-runtime-env',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.url?.split('?', 1)[0] !== RUNTIME_ENV_SCRIPT_PATH) {
          next();
          return;
        }

        response.statusCode = 200;
        response.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        response.setHeader('Cache-Control', 'no-store');
        response.end(buildDocumentsRuntimeEnvScript());
      });
    },
    // Static hosting has no dev middleware: emit the script referenced by the
    // injected tag. Without it the request falls through to the SPA fallback
    // (index.html served as text/html), the module script fails to parse, and
    // every runtime env read returns undefined.
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: RUNTIME_ENV_SCRIPT_PATH.replace(/^\//u, ''),
        source: buildDocumentsRuntimeEnvScript(readBrowserRuntimeEnvDocumentOverrides(configDir)),
      });
    },
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const scriptTag = `<script type="module" src="${RUNTIME_ENV_SCRIPT_PATH}"></script>`;
        if (html.includes(scriptTag)) {
          return html;
        }
        if (!HTML_MODULE_SCRIPT_PATTERN.test(html)) {
          throw new Error('Documents index.html must contain a module script');
        }
        return html.replace(HTML_MODULE_SCRIPT_PATTERN, `${scriptTag}\n    $&`);
      },
    },
  };
}

function buildDocumentsRuntimeEnvScript(overrides: Record<string, string> = {}): string {
  const runtimeEnv: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (!key.startsWith('VITE_')) {
      continue;
    }
    const trimmed = value?.trim();
    if (trimmed) {
      runtimeEnv[key] = trimmed;
    }
  }
  Object.assign(runtimeEnv, overrides);

  const serializedEnv = JSON.stringify(runtimeEnv)
    .replace(/</g, '\\u003C')
    .replace(/>/g, '\\u003E')
    .replace(/&/g, '\\u0026');

  return `window.__SDKWORK_DOCUMENTS_ENV__ = Object.freeze(${serializedEnv});\n`;
}

export default defineConfig(({ mode }) => {
  const configDir = import.meta.dirname;
  const repoRoot = path.resolve(configDir, '../..');
  const sdkCommonDist = path.resolve(
    repoRoot,
    '../sdkwork-sdk-commons/sdkwork-sdk-common-typescript/dist/index.js',
  );
  const sdkCommonSource = path.resolve(
    repoRoot,
    '../sdkwork-sdk-commons/sdkwork-sdk-common-typescript/src/index.ts',
  );
  const workspaceRoot = path.resolve(repoRoot, '..');
  const env = loadEnv(mode, configDir, '');

  const bootstrapAccessToken = env.SDKWORK_ACCESS_TOKEN ?? process.env.SDKWORK_ACCESS_TOKEN;
  const applicationPublicHttpUrl =
    env.VITE_SDKWORK_DOCUMENTS_APPLICATION_PUBLIC_HTTP_URL?.trim() || 'http://127.0.0.1:18084';
  const applicationBackendHttpUrl =
    env.VITE_SDKWORK_DOCUMENTS_APPLICATION_BACKEND_HTTP_URL?.trim() || applicationPublicHttpUrl;
  const applicationOpenHttpUrl =
    env.VITE_SDKWORK_DOCUMENTS_APPLICATION_OPEN_HTTP_URL?.trim() || applicationPublicHttpUrl;
  const platformGatewayUrl =
    env.VITE_SDKWORK_DOCUMENTS_PLATFORM_API_GATEWAY_HTTP_URL?.trim() || 'http://127.0.0.1:3900';

  return {
    plugins: [
      // The bootstrap credential reaches the renderer only through the shared IAM
      // plugin (dev-server HTML injection as
      // `globalThis.__SDKWORK_CREDENTIAL_ENTRY_BOOTSTRAP_ACCESS_TOKEN__`).
      // `define['process.env.SDKWORK_ACCESS_TOKEN']` is NOT a valid handoff
      // (IAM_CREDENTIAL_ENTRY_SPEC.md section 4/5).
      createSdkworkCredentialEntryBootstrapVitePlugin({
        accessToken: bootstrapAccessToken,
        environment: resolveViteEnvironment(mode, process.env),
      }),
      documentsRuntimeEnvPlugin(), react(), tailwindcss(),
    ],
    resolve: {
      // React must resolve to one instance: a second copy makes every hook in it read a null dispatcher.
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(configDir, '.'),
      },
      // Workspace packages are consumed as TypeScript sources. Prefer `.ts`
      // over a machine-local (or legacy committed) `src/*.js` so compiled
      // residue can never shadow the source plane in dev, build, or tests.
      extensions: ['.mts', '.ts', '.tsx', '.mjs', '.js', '.jsx', '.json'],
    },
    server: {
      host: '127.0.0.1',
      port: Number.parseInt(env.VITE_SDKWORK_DOCUMENTS_PC_DEV_PORT ?? '3902', 10),
      strictPort: true,
      fs: {
        allow: [
          configDir,
          repoRoot,
          path.resolve(repoRoot, '../sdkwork-sdk-commons'),
          path.resolve(repoRoot, '../sdkwork-appbase'),
          path.resolve(repoRoot, '../sdkwork-ui'),
          path.resolve(repoRoot, '../sdkwork-core'),
          path.resolve(repoRoot, '../sdkwork-utils'),
        ],
      },
      proxy: {
        '/app/v3/api': {
          target: applicationPublicHttpUrl,
          changeOrigin: true,
        },
        '/backend/v3/api': {
          target: applicationBackendHttpUrl,
          changeOrigin: true,
        },
        '/doc/v3/api': {
          target: applicationOpenHttpUrl,
          changeOrigin: true,
        },
        '/v1': {
          target: platformGatewayUrl,
          changeOrigin: true,
        },
        '/openapi.json': {
          target: platformGatewayUrl,
          changeOrigin: true,
        },
        '/openapi/schema-tabs.json': {
          target: platformGatewayUrl,
          changeOrigin: true,
        },
        '/cloud/v3': {
          target: platformGatewayUrl,
          changeOrigin: true,
        },
        '/payments/v3': {
          target: platformGatewayUrl,
          changeOrigin: true,
        },
        '/paas/v3': {
          target: platformGatewayUrl,
          changeOrigin: true,
        },
      },
    },
    build: {
      target: 'esnext',
      outDir: resolveBrowserDistOutDir(resolveViteEnvironment(mode, env)),
      sourcemap: true,
    },
  };
});
