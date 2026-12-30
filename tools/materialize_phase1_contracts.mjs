#!/usr/bin/env node
/**
 * Materialize SDKWork Documents phase-1 contract skeleton.
 * Run: node tools/materialize_phase1_contracts.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";

import { sdkWorkEnvelopeComponentSchemas } from "../../sdkwork-specs/tools/lib/openapi-envelope-schemas.mjs";

const { values } = parseArgs({
  options: {
    check: { type: "boolean", default: false },
  },
});

const root = process.cwd();
const owner = "sdkwork-documents";
const domain = "content";
const capability = "documents";
const version = "0.1.0";
const standardVersion = "2026-06-20";
const openPrefix = "/doc/v3/api";
const openSchemaUrl = "/doc/v3/openapi.json";
const appPrefix = "/app/v3/api";
const appSchemaUrl = "/app/v3/openapi.json";
const backendPrefix = "/backend/v3/api";
const backendSchemaUrl = "/backend/v3/openapi.json";

const PHASE1_REQUIRED_ARTIFACTS = [
  "AGENTS.md",
  "agent.app.config.json",
  "agent.workflow.json",
  "specs/component.spec.json",
  "apis/authority-manifest.json",
  "database/database.manifest.json",
  "etc/topology/standalone.development.env",
  "scripts/documents-dev.mjs",
  "sdks/_route-manifests/open-api/sdkwork-routes-documents-open-api.route-manifest.json",
  "sdks/_route-manifests/app-api/sdkwork-routes-documents-app-api.route-manifest.json",
  "sdks/_route-manifests/backend-api/sdkwork-routes-documents-backend-api.route-manifest.json",
  "sdks/sdkwork-documents-sdk/sdk-manifest.json",
  "sdks/sdkwork-documents-sdk/openapi/documents-open-api.openapi.json",
  "sdks/sdkwork-documents-app-sdk/sdk-manifest.json",
  "sdks/sdkwork-documents-app-sdk/openapi/documents-app-api.openapi.json",
  "sdks/sdkwork-documents-backend-sdk/sdk-manifest.json",
  "sdks/sdkwork-documents-backend-sdk/openapi/documents-backend-api.openapi.json",
];

if (values.check) {
  const missing = PHASE1_REQUIRED_ARTIFACTS.filter(
    (relativePath) => !fs.existsSync(path.join(root, relativePath)),
  );
  if (missing.length > 0) {
    console.error(
      `Documents phase1 contract check failed:\n${missing.map((item) => `- ${item}`).join("\n")}`,
    );
    process.exit(1);
  }
  console.log("Documents phase1 contract check passed.");
  process.exit(0);
}

function writeText(relativePath, content) {
  const target = path.join(root, relativePath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content.replace(/\r\n/g, "\n"), "utf8");
  console.log(`wrote ${relativePath}`);
}

function writeTextIfMissing(relativePath, content) {
  const target = path.join(root, relativePath);
  if (fs.existsSync(target)) {
    return;
  }
  writeText(relativePath, content);
}

function writeJson(relativePath, value) {
  writeText(relativePath, `${JSON.stringify(value, null, 2)}\n`);
}

function writeJsonIfMissing(relativePath, value) {
  const target = path.join(root, relativePath);
  if (fs.existsSync(target)) {
    return;
  }
  writeJson(relativePath, value);
}

function readJsonIfExists(relativePath) {
  const target = path.join(root, relativePath);
  if (!fs.existsSync(target)) {
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(target, "utf8"));
  } catch {
    return null;
  }
}

/**
 * Preserve contract paths and component schemas that a later phase added on top
 * of the phase-1 skeleton (the developer catalog is one such extension). The
 * scaffold owns its own definitions; unknown keys stay untouched.
 */
function mergeOpenApiSpec(existing, generated) {
  if (!existing) {
    return generated;
  }
  return {
    ...generated,
    paths: { ...generated.paths, ...(existing.paths ?? {}) },
    components: {
      ...generated.components,
      schemas: {
        ...(generated.components?.schemas ?? {}),
        ...(existing.components?.schemas ?? {}),
      },
    },
  };
}

/** Preserve routes contributed after the phase-1 skeleton. */
function mergeRouteManifest(existing, generated) {
  if (!existing) {
    return generated;
  }
  const key = (route) => `${route.method} ${route.path}`;
  const routes = new Map(generated.routes.map((route) => [key(route), route]));
  for (const route of existing.routes ?? []) {
    if (!routes.has(key(route))) {
      routes.set(key(route), route);
    }
  }
  return { ...generated, routes: [...routes.values()] };
}

function problemResponseRef() {
  return {
    description: "Problem detail",
    content: {
      "application/problem+json": {
        schema: { $ref: "#/components/schemas/ProblemDetail" },
      },
    },
  };
}

function problemResponses() {
  const statuses = ["400", "401", "403", "404", "409", "422", "429", "500"];
  const out = {};
  for (const status of statuses) {
    out[status] = problemResponseRef();
  }
  return out;
}

function openApiSecuritySchemes(authMode) {
  if (authMode === "api-key") {
    return {
      ApiKey: {
        type: "apiKey",
        in: "header",
        name: "X-API-Key",
        description: "Open API credential",
      },
    };
  }
  return {
    AuthToken: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    AccessToken: {
      type: "apiKey",
      in: "header",
      name: "Access-Token",
      description: "Session access token",
    },
  };
}

function operationSecurity(authMode) {
  if (authMode === "api-key") {
    return [{ ApiKey: [] }];
  }
  return [{ AuthToken: [], AccessToken: [] }];
}

function operationMeta({
  operationId,
  authority,
  sdkFamily,
  apiSurface,
  authMode,
  permission,
  auditEvent,
  idempotent = false,
}) {
  const meta = {
    operationId,
    tags: [capability],
    "x-sdkwork-owner": owner,
    "x-sdkwork-api-authority": authority,
    "x-sdkwork-sdk-family": sdkFamily,
    "x-sdkwork-api-surface": apiSurface,
    "x-sdkwork-request-context": "WebRequestContext",
    "x-sdkwork-auth-mode": authMode,
    "x-sdkwork-permission": permission,
    "x-sdkwork-audit-event": auditEvent,
    security: operationSecurity(authMode),
    responses: {
      "200": {
        description: "OK",
        content: { "application/json": { schema: { type: "object" } } },
      },
      ...problemResponses(),
    },
  };
  if (idempotent) {
    meta["x-sdkwork-idempotent"] = true;
    meta.parameters = [
      ...(meta.parameters ?? []),
      {
        name: "Idempotency-Key",
        in: "header",
        required: true,
        schema: { type: "string" },
      },
    ];
  }
  return meta;
}

function buildOpenApi({ title, authority, sdkFamily, apiSurface, authMode, paths }) {
  return {
    openapi: "3.1.2",
    info: { title, version },
    servers: [
      { url: "https://api.sdkwork.com", description: "SDKWork production API" },
      { url: "http://localhost:8080", description: "Local/private API" },
    ],
    "x-sdkwork-owner": owner,
    "x-sdkwork-domain": domain,
    "x-sdkwork-capability": capability,
    "x-sdkwork-api-authority": authority,
    "x-sdkwork-sdk-family": sdkFamily,
    paths,
    components: {
      securitySchemes: openApiSecuritySchemes(authMode),
      schemas: {
        ...sdkWorkEnvelopeComponentSchemas,
        DocumentCapabilities: {
          type: "object",
          required: ["version", "supportedFormats"],
          properties: {
            version: { type: "string" },
            supportedFormats: { type: "array", items: { type: "string" } },
          },
        },
        Document: {
          type: "object",
          required: ["id", "title", "status"],
          properties: {
            id: { type: "string" },
            title: { type: "string" },
            status: { type: "string" },
            body: { type: "string" },
          },
        },
        DocumentCreateRequest: {
          type: "object",
          required: ["title"],
          properties: {
            title: { type: "string" },
            body: { type: "string" },
          },
        },
        DocumentUpdateRequest: {
          type: "object",
          properties: {
            title: { type: "string" },
            body: { type: "string" },
            status: { type: "string" },
          },
        },
        DocumentCapabilitiesResponse: {
          allOf: [
            { $ref: "#/components/schemas/SdkWorkApiResponse" },
            {
              type: "object",
              properties: {
                data: {
                  type: "object",
                  additionalProperties: false,
                  required: ["item"],
                  properties: {
                    item: { $ref: "#/components/schemas/DocumentCapabilities" },
                  },
                },
              },
            },
          ],
        },
        DocumentResponse: {
          allOf: [
            { $ref: "#/components/schemas/SdkWorkApiResponse" },
            {
              type: "object",
              properties: {
                data: {
                  type: "object",
                  additionalProperties: false,
                  required: ["item"],
                  properties: {
                    item: { $ref: "#/components/schemas/Document" },
                  },
                },
              },
            },
          ],
        },
        SdkReferenceGenerationRequest: {
          type: "object",
          additionalProperties: false,
          required: ["spec", "language"],
          properties: {
            spec: {
              type: "object",
              additionalProperties: true,
              description: "OpenAPI/documentation spec to generate SDK reference from",
            },
            language: { type: "string" },
            config: {
              type: "object",
              additionalProperties: true,
              properties: {
                name: { type: "string" },
                version: { type: "string" },
                language: { type: "string" },
                sdkType: { type: "string" },
                outputPath: { type: "string" },
                apiSpecPath: { type: "string" },
                baseUrl: { type: "string" },
              },
            },
          },
        },
        SdkReferenceResponse: {
          allOf: [
            { $ref: "#/components/schemas/SdkWorkApiResponse" },
            {
              type: "object",
              properties: {
                data: {
                  type: "object",
                  additionalProperties: true,
                },
              },
            },
          ],
        },
        DocumentListResponse: {
          allOf: [
            { $ref: "#/components/schemas/SdkWorkApiResponse" },
            {
              type: "object",
              properties: {
                data: {
                  type: "object",
                  additionalProperties: false,
                  required: ["items", "pageInfo"],
                  properties: {
                    items: {
                      type: "array",
                      items: { $ref: "#/components/schemas/Document" },
                    },
                    pageInfo: { $ref: "#/components/schemas/PageInfo" },
                  },
                },
              },
            },
          ],
        },
      },
    },
  };
}

const openPaths = {
  [`${openPrefix}/documents/capabilities`]: {
    get: {
      ...operationMeta({
        operationId: "capabilities.retrieve",
        authority: "sdkwork-documents-open-api",
        sdkFamily: "sdkwork-documents-sdk",
        apiSurface: "open-api",
        authMode: "api-key",
        permission: "documents.capabilities.read",
        auditEvent: "documents.capabilities.retrieved",
      }),
      responses: {
        "200": {
          description: "OK",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DocumentCapabilitiesResponse" },
            },
          },
        },
        ...problemResponses(),
      },
    },
  },
  [`${openPrefix}/documents`]: {
    get: {
      ...operationMeta({
        operationId: "documents.list",
        authority: "sdkwork-documents-open-api",
        sdkFamily: "sdkwork-documents-sdk",
        apiSurface: "open-api",
        authMode: "api-key",
        permission: "documents.read",
        auditEvent: "documents.listed",
      }),
      responses: {
        "200": {
          description: "OK",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DocumentListResponse" },
            },
          },
        },
        ...problemResponses(),
      },
    },
  },
  [`${openPrefix}/documents/{documentId}`]: {
    get: {
      ...operationMeta({
        operationId: "documents.retrieve",
        authority: "sdkwork-documents-open-api",
        sdkFamily: "sdkwork-documents-sdk",
        apiSurface: "open-api",
        authMode: "api-key",
        permission: "documents.read",
        auditEvent: "documents.retrieved",
      }),
      parameters: [
        {
          name: "documentId",
          in: "path",
          required: true,
          schema: { type: "string" },
        },
      ],
      responses: {
        "200": {
          description: "OK",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DocumentResponse" },
            },
          },
        },
        ...problemResponses(),
      },
    },
  },
};

const appPaths = {
  [`${appPrefix}/documents`]: {
    get: {
      ...operationMeta({
        operationId: "documents.list",
        authority: "sdkwork-documents-app-api",
        sdkFamily: "sdkwork-documents-app-sdk",
        apiSurface: "app-api",
        authMode: "dual-token",
        permission: "documents.read",
        auditEvent: "documents.listed",
      }),
      responses: {
        "200": {
          description: "OK",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DocumentListResponse" },
            },
          },
        },
        ...problemResponses(),
      },
    },
    post: {
      ...operationMeta({
        operationId: "documents.create",
        authority: "sdkwork-documents-app-api",
        sdkFamily: "sdkwork-documents-app-sdk",
        apiSurface: "app-api",
        authMode: "dual-token",
        permission: "documents.write",
        auditEvent: "documents.created",
        idempotent: true,
      }),
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/DocumentCreateRequest" },
          },
        },
      },
      responses: {
        "201": {
          description: "Created",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DocumentResponse" },
            },
          },
        },
        ...problemResponses(),
      },
    },
  },
  [`${appPrefix}/documents/{documentId}`]: {
    get: {
      ...operationMeta({
        operationId: "documents.retrieve",
        authority: "sdkwork-documents-app-api",
        sdkFamily: "sdkwork-documents-app-sdk",
        apiSurface: "app-api",
        authMode: "dual-token",
        permission: "documents.read",
        auditEvent: "documents.retrieved",
      }),
      parameters: [
        {
          name: "documentId",
          in: "path",
          required: true,
          schema: { type: "string" },
        },
      ],
      responses: {
        "200": {
          description: "OK",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DocumentResponse" },
            },
          },
        },
        ...problemResponses(),
      },
    },
    patch: {
      ...operationMeta({
        operationId: "documents.update",
        authority: "sdkwork-documents-app-api",
        sdkFamily: "sdkwork-documents-app-sdk",
        apiSurface: "app-api",
        authMode: "dual-token",
        permission: "documents.write",
        auditEvent: "documents.updated",
      }),
      parameters: [
        {
          name: "documentId",
          in: "path",
          required: true,
          schema: { type: "string" },
        },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/DocumentUpdateRequest" },
          },
        },
      },
      responses: {
        "200": {
          description: "OK",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DocumentResponse" },
            },
          },
        },
        ...problemResponses(),
      },
    },
  },
  [`${appPrefix}/sdk_reference/archives`]: {
    post: {
      ...operationMeta({
        operationId: "sdkReference.archivesCreate",
        authority: "sdkwork-documents-app-api",
        sdkFamily: "sdkwork-documents-app-sdk",
        apiSurface: "app-api",
        authMode: "dual-token",
        permission: "archives.create",
        auditEvent: "sdkReference.archivesCreated",
        idempotent: true,
      }),
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/SdkReferenceGenerationRequest" },
          },
        },
      },
      responses: {
        "201": {
          description: "Created",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/SdkReferenceResponse" },
            },
          },
        },
        ...problemResponses(),
      },
    },
  },
  [`${appPrefix}/sdk_reference/documentation`]: {
    post: {
      ...operationMeta({
        operationId: "sdkReference.documentationCreate",
        authority: "sdkwork-documents-app-api",
        sdkFamily: "sdkwork-documents-app-sdk",
        apiSurface: "app-api",
        authMode: "dual-token",
        permission: "documentation.create",
        auditEvent: "sdkReference.documentationCreated",
        idempotent: true,
      }),
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/SdkReferenceGenerationRequest" },
          },
        },
      },
      responses: {
        "201": {
          description: "Created",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/SdkReferenceResponse" },
            },
          },
        },
        ...problemResponses(),
      },
    },
  },
};

const backendPaths = {
  [`${backendPrefix}/documents`]: {
    get: {
      ...operationMeta({
        operationId: "documents.list",
        authority: "sdkwork-documents-backend-api",
        sdkFamily: "sdkwork-documents-backend-sdk",
        apiSurface: "backend-api",
        authMode: "dual-token",
        permission: "documents.admin.read",
        auditEvent: "documents.admin.listed",
      }),
      responses: {
        "200": {
          description: "OK",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DocumentListResponse" },
            },
          },
        },
        ...problemResponses(),
      },
    },
    post: {
      ...operationMeta({
        operationId: "documents.create",
        authority: "sdkwork-documents-backend-api",
        sdkFamily: "sdkwork-documents-backend-sdk",
        apiSurface: "backend-api",
        authMode: "dual-token",
        permission: "documents.admin.write",
        auditEvent: "documents.admin.created",
        idempotent: true,
      }),
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/DocumentCreateRequest" },
          },
        },
      },
      responses: {
        "201": {
          description: "Created",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DocumentResponse" },
            },
          },
        },
        ...problemResponses(),
      },
    },
  },
  [`${backendPrefix}/documents/{documentId}`]: {
    get: {
      ...operationMeta({
        operationId: "documents.retrieve",
        authority: "sdkwork-documents-backend-api",
        sdkFamily: "sdkwork-documents-backend-sdk",
        apiSurface: "backend-api",
        authMode: "dual-token",
        permission: "documents.admin.read",
        auditEvent: "documents.admin.retrieved",
      }),
      parameters: [
        {
          name: "documentId",
          in: "path",
          required: true,
          schema: { type: "string" },
        },
      ],
      responses: {
        "200": {
          description: "OK",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DocumentResponse" },
            },
          },
        },
        ...problemResponses(),
      },
    },
    patch: {
      ...operationMeta({
        operationId: "documents.update",
        authority: "sdkwork-documents-backend-api",
        sdkFamily: "sdkwork-documents-backend-sdk",
        apiSurface: "backend-api",
        authMode: "dual-token",
        permission: "documents.admin.write",
        auditEvent: "documents.admin.updated",
      }),
      parameters: [
        {
          name: "documentId",
          in: "path",
          required: true,
          schema: { type: "string" },
        },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/DocumentUpdateRequest" },
          },
        },
      },
      responses: {
        "200": {
          description: "OK",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DocumentResponse" },
            },
          },
        },
        ...problemResponses(),
      },
    },
    delete: {
      ...operationMeta({
        operationId: "documents.delete",
        authority: "sdkwork-documents-backend-api",
        sdkFamily: "sdkwork-documents-backend-sdk",
        apiSurface: "backend-api",
        authMode: "dual-token",
        permission: "documents.admin.delete",
        auditEvent: "documents.admin.deleted",
      }),
      parameters: [
        {
          name: "documentId",
          in: "path",
          required: true,
          schema: { type: "string" },
        },
      ],
      responses: {
        "204": { description: "No Content" },
        ...problemResponses(),
      },
    },
  },
};

const openApiOpen = buildOpenApi({
  title: "SDKWork Documents Open API",
  authority: "sdkwork-documents-open-api",
  sdkFamily: "sdkwork-documents-sdk",
  apiSurface: "open-api",
  authMode: "api-key",
  paths: openPaths,
});
const openApiApp = buildOpenApi({
  title: "SDKWork Documents App API",
  authority: "sdkwork-documents-app-api",
  sdkFamily: "sdkwork-documents-app-sdk",
  apiSurface: "app-api",
  authMode: "dual-token",
  paths: appPaths,
});
const openApiBackend = buildOpenApi({
  title: "SDKWork Documents Backend API",
  authority: "sdkwork-documents-backend-api",
  sdkFamily: "sdkwork-documents-backend-sdk",
  apiSurface: "backend-api",
  authMode: "dual-token",
  paths: backendPaths,
});

function routeManifest(surface, crateName, authority, sdkFamily, prefix, openApiPath, routes) {
  return {
    schemaVersion: 1,
    kind: "sdkwork.route.manifest",
    packageName: crateName,
    surface,
    owner,
    domain,
    capability,
    apiAuthority: authority,
    sdkFamily,
    prefix,
    source: {
      crateRoot: `crates/${crateName}`,
      crateImport: crateName.replaceAll("-", "_"),
      openApiAuthority: openApiPath,
    },
    routes,
  };
}

function manifestRoutes(openApiSpec, authMode) {
  const routes = [];
  for (const [routePath, methods] of Object.entries(openApiSpec.paths)) {
    for (const [method, operation] of Object.entries(methods)) {
      if (!operation.operationId) continue;
      routes.push({
        method: method.toUpperCase(),
        path: routePath,
        operationId: operation.operationId,
        tags: operation.tags ?? [capability],
        auth: {
          mode: authMode === "api-key" ? "api-key" : "dual-token",
          required: true,
        },
        handler: { module: "crate::routes", name: null },
        ownership: { owner, apiAuthority: operation["x-sdkwork-api-authority"] },
        requestContext: "WebRequestContext",
        apiSurface: operation["x-sdkwork-api-surface"],
      });
    }
  }
  return routes;
}

const platformSdkDependencies = [
  {
    workspace: "sdkwork-web-framework",
    role: "http-web-framework-runtime",
    required: true,
    dependencyMode: "platform-framework",
    generatedTransportImportPolicy: "forbidden",
  },
  {
    workspace: "sdkwork-database",
    role: "database-runtime",
    required: true,
    dependencyMode: "platform-framework",
    generatedTransportImportPolicy: "forbidden",
  },
  {
    workspace: "sdkwork-utils",
    role: "cross-language-utility-runtime",
    required: true,
    dependencyMode: "platform-framework",
    generatedTransportImportPolicy: "forbidden",
  },
  {
    workspace: "sdkwork-appbase",
    role: "appbase-platform-runtime",
    required: true,
    dependencyMode: "platform-framework",
    generatedTransportImportPolicy: "forbidden",
  },
  {
    workspace: "sdkwork-sdk-generator",
    role: "sdk-generation-tooling",
    required: true,
    dependencyMode: "platform-tooling",
    generatedTransportImportPolicy: "forbidden",
  },
];

function sdkFamilyAssembly({ sdkFamily, authority, prefix, schemaUrl, specFile, clientName }) {
  return {
    schemaVersion: 1,
    kind: "sdkwork.sdk.assembly",
    sdkOwner: owner,
    sdkFamily,
    apiAuthority: authority,
    generationInputSpec: specFile,
    discoverySurface: { apiPrefix: prefix, schemaUrl },
    languages: ["typescript", "rust", "java"],
    metadata: { managedBy: "tools/materialize_phase1_contracts.mjs" },
  };
}

function sdkManifest({ sdkFamily, authority, prefix, specFile, clientName }) {
  return {
    schemaVersion: 1,
    kind: "sdkwork.sdk.manifest",
    sdkFamily,
    sdkOwner: owner,
    domain,
    capability,
    apiAuthority: authority,
    apiPrefix: prefix,
    generationInputSpec: specFile,
    sdkClients: [clientName],
    metadata: { version, managedBy: "tools/materialize_phase1_contracts.mjs" },
  };
}

const sdkFamilies = [
  {
    dir: "sdks/sdkwork-documents-sdk",
    authority: "sdkwork-documents-open-api",
    prefix: openPrefix,
    schemaUrl: openSchemaUrl,
    specFile: "openapi/documents-open-api.openapi.json",
    client: "SdkworkDocumentsOpenClient",
    openApi: openApiOpen,
    surface: "open-api",
    crate: "sdkwork-routes-documents-open-api",
    authMode: "api-key",
  },
  {
    dir: "sdks/sdkwork-documents-app-sdk",
    authority: "sdkwork-documents-app-api",
    prefix: appPrefix,
    schemaUrl: appSchemaUrl,
    specFile: "openapi/documents-app-api.openapi.json",
    client: "SdkworkDocumentsAppClient",
    openApi: openApiApp,
    surface: "app-api",
    crate: "sdkwork-routes-documents-app-api",
    authMode: "dual-token",
  },
  {
    dir: "sdks/sdkwork-documents-backend-sdk",
    authority: "sdkwork-documents-backend-api",
    prefix: backendPrefix,
    schemaUrl: backendSchemaUrl,
    specFile: "openapi/documents-backend-api.openapi.json",
    client: "SdkworkDocumentsBackendClient",
    openApi: openApiBackend,
    surface: "backend-api",
    crate: "sdkwork-routes-documents-backend-api",
    authMode: "dual-token",
  },
];

for (const family of sdkFamilies) {
  const specPath = `${family.dir}/openapi/${path.basename(family.specFile)}`;
  const mergedSpec = mergeOpenApiSpec(readJsonIfExists(specPath), family.openApi);
  writeJson(specPath, mergedSpec);
  const sdkManifestPath = `${family.dir}/sdk-manifest.json`;
  writeJson(
    sdkManifestPath,
    {
      ...sdkFamilyAssembly({
        sdkFamily: path.basename(family.dir),
        authority: family.authority,
        prefix: family.prefix,
        schemaUrl: family.schemaUrl,
        specFile: family.specFile,
        clientName: family.client,
      }),
      ...sdkManifest({
        sdkFamily: path.basename(family.dir),
        authority: family.authority,
        prefix: family.prefix,
        specFile: family.specFile,
        clientName: family.client,
      }),
      ...(readJsonIfExists(sdkManifestPath) ?? {}),
    },
  );
  writeText(
    `${family.dir}/README.md`,
    `# ${path.basename(family.dir)}\n\nOwner: ${owner}\nAuthority: ${family.authority}\n`,
  );
  writeText(`${family.dir}/specs/README.md`, `# ${path.basename(family.dir)} component specs\n`);
  writeJson(`${family.dir}/specs/component.spec.json`, {
    schemaVersion: 1,
    kind: "sdkwork.component.spec",
    component: {
      name: path.basename(family.dir),
      type: "sdk-family",
      domain,
      capability,
      owner,
    },
    contracts: {
      sdkClients: [family.client],
      sdkDependencies: platformSdkDependencies,
      dependencyApiExports: [],
      dependencyApiSurfaces: [],
    },
  });

  const routeManifestPath = `sdks/_route-manifests/${family.surface}/${family.crate}.route-manifest.json`;
  writeJson(
    routeManifestPath,
    mergeRouteManifest(
      readJsonIfExists(routeManifestPath),
      routeManifest(
        family.surface,
        family.crate,
        family.authority,
        path.basename(family.dir),
        family.prefix,
        `${family.dir}/${family.specFile}`,
        manifestRoutes(mergedSpec, family.authMode),
      ),
    ),
  );
}

writeJson("specs/component.spec.json", {
  schemaVersion: 1,
  kind: "sdkwork.component.spec",
  component: {
    name: owner,
    displayName: "SDKWork Documents",
    version,
    type: "web-backend-service",
    root: owner,
    domain,
    capability,
    surface: "backend-service",
    languages: ["rust", "typescript"],
    generated: false,
    status: "draft",
    manifests: [
      "agent.app.config.json",
      "AGENTS.md",
      "specs/component.spec.json",
      ...sdkFamilies.map((f) => `${f.dir}/sdk-manifest.json`),
    ],
  },
  canonicalSpecs: [
    { file: "WEB_FRAMEWORK_SPEC.md", path: "../sdkwork-specs/WEB_FRAMEWORK_SPEC.md" },
    { file: "WEB_BACKEND_SPEC.md", path: "../sdkwork-specs/WEB_BACKEND_SPEC.md" },
    { file: "DATABASE_SPEC.md", path: "../sdkwork-specs/DATABASE_SPEC.md" },
    { file: "DATABASE_FRAMEWORK_SPEC.md", path: "../sdkwork-specs/DATABASE_FRAMEWORK_SPEC.md" },
    { file: "DEPLOYMENT_SPEC.md", path: "../sdkwork-specs/DEPLOYMENT_SPEC.md" },
    { file: "API_SPEC.md", path: "../sdkwork-specs/API_SPEC.md" },
    { file: "SDK_SPEC.md", path: "../sdkwork-specs/SDK_SPEC.md" },
    { file: "SDK_WORKSPACE_GENERATION_SPEC.md", path: "../sdkwork-specs/SDK_WORKSPACE_GENERATION_SPEC.md" },
    { file: "TEST_SPEC.md", path: "../sdkwork-specs/TEST_SPEC.md" },
  ],
  contracts: {
    apiAuthorities: sdkFamilies.map((f) => ({
      name: f.authority,
      prefix: f.prefix,
      authorityOpenApi: `${f.dir}/${f.specFile}`,
      sdkFamily: path.basename(f.dir),
    })),
    sdkClients: sdkFamilies.map((f) => f.client),
    sdkDependencies: platformSdkDependencies,
    runtimeEntrypoints: [
      "sdkwork-documents-app-api",
      "sdkwork-documents-backend-api",
      "sdkwork-documents-open-api",
      "crates/sdkwork-routes-documents-app-api/src/runtime.rs",
    ],
    configKeys: [
      "SDKWORK_DATABASE_*",
      "SDKWORK_DOCUMENTS_TENANT_ID",
      "SDKWORK_DOCUMENTS_USER_ID",
      "SDKWORK_DOCUMENTS_OPERATOR_ID",
      "SDKWORK_DOCUMENTS_APPLICATION_PUBLIC_HTTP_BIND",
      "SDKWORK_DOCUMENTS_APPLICATION_BACKEND_HTTP_BIND",
      "SDKWORK_DOCUMENTS_APPLICATION_OPEN_HTTP_BIND",
      "SDKWORK_DOCUMENTS_DEV_AUTH_BYPASS",
    ],
    dependencyApiExports: [],
    dependencyApiSurfaces: [],
    events: ["documents.document.created", "documents.document.updated", "documents.document.deleted"],
  },
  verification: {
    commands: [
      "pnpm verify",
      "node sdks/test/verify-sdk-ownership-boundaries.test.mjs",
    ],
  },
  metadata: { standardVersion, managedBy: "tools/materialize_phase1_contracts.mjs" },
});

if (!fs.existsSync(path.join(root, "specs/topology.spec.json"))) {
  writeJson("specs/topology.spec.json", {
    schemaVersion: 2,
    kind: "sdkwork.app.topology",
    appId: owner,
    archetype: "application-http-gateway",
    profileRoot: "etc/topology",
    profilePattern: "{deploymentProfile}.{serviceLayout}.{environment}.env",
  });
}

writeJsonIfMissing("database/database.manifest.json", {
  schemaVersion: 2,
  kind: "sdkwork.database.module",
  moduleId: "documents",
  serviceCode: "DOCUMENTS",
  displayName: "Documents Database",
  owner: "documents-platform",
  engines: ["postgres"],
  defaultEngine: "postgres",
  tablePrefix: "documents_",
  contractVersion: "1.0.0",
  baselineStrategy: "baseline-plus-migrations",
  modules: [],
  lifecycle: {
    autoMigrate: false,
    seedOnBoot: false,
    defaultSeedLocale: "zh-CN",
    defaultSeedProfile: "standard",
    supportedSeedLocales: ["zh-CN", "en-US", "ja-JP", "de-DE", "fr-FR", "ru-RU", "ko-KR"],
    activeSeedLocales: ["zh-CN", "en-US"],
    driftCheckIntervalSec: 60,
  },
  paths: {
    contract: "contract/schema.yaml",
    migrations: "migrations",
    seeds: "seeds",
    driftPolicy: "drift/policy.yaml",
  },
  spi: { provider: "default", hooks: [] },
  databaseRole: "authoritative-server",
});

writeTextIfMissing(
  "database/contract/schema.yaml",
  `schema_version: 1
kind: sdkwork.database.schema
module_id: documents
database_role: authoritative-server
contract_version: 1.0.0
owner_team: documents-platform
compliance_level: L2
engines:
  - postgres
table_prefix: documents_
tables:
  - name: documents_document
    lifecycle_status: active
    owner: documents-platform
  - name: documents_document_revision
    lifecycle_status: active
    owner: documents-platform
  - name: documents_category
    lifecycle_status: active
    owner: documents-platform
  - name: documents_tag
    lifecycle_status: active
    owner: documents-platform
  - name: documents_document_tag
    lifecycle_status: active
    owner: documents-platform
`,
);

writeJsonIfMissing("database/contract/prefix-registry.json", {
  schemaVersion: 1,
  kind: "sdkwork.database.prefix-registry",
  prefixes: [{ prefix: "documents_", owner: "documents-platform" }],
});
writeJsonIfMissing("database/contract/table-registry.json", {
  schemaVersion: 1,
  kind: "sdkwork.database.table-registry",
  tables: [
    {
      table_name: "documents_document",
      owner: "documents-platform",
      compliance_level: "L2",
      lifecycle_status: "active",
    },
    {
      table_name: "documents_document_revision",
      owner: "documents-platform",
      compliance_level: "L2",
      lifecycle_status: "active",
    },
    {
      table_name: "documents_category",
      owner: "documents-platform",
      compliance_level: "L2",
      lifecycle_status: "active",
    },
    {
      table_name: "documents_tag",
      owner: "documents-platform",
      compliance_level: "L2",
      lifecycle_status: "active",
    },
    {
      table_name: "documents_document_tag",
      owner: "documents-platform",
      compliance_level: "L2",
      lifecycle_status: "active",
    },
  ],
});

writeTextIfMissing(
  "database/ddl/baseline/postgres/0001_documents_baseline.sql",
  `-- SDKWork Documents baseline DDL
CREATE TABLE IF NOT EXISTS documents_document (
  id UUID PRIMARY KEY,
  tenant_id BIGINT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_documents_document_tenant ON documents_document (tenant_id);

CREATE TABLE IF NOT EXISTS documents_document_revision (
  id UUID PRIMARY KEY,
  tenant_id BIGINT NOT NULL,
  document_id UUID NOT NULL REFERENCES documents_document (id) ON DELETE CASCADE,
  locale TEXT NOT NULL,
  slug TEXT,
  drive_space_id TEXT,
  drive_node_id TEXT,
  content_checksum_sha256 TEXT,
  content_version BIGINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_documents_document_revision_document
  ON documents_document_revision (tenant_id, document_id, content_version DESC);

CREATE TABLE IF NOT EXISTS documents_category (
  id UUID PRIMARY KEY,
  tenant_id BIGINT NOT NULL,
  app_key TEXT NOT NULL DEFAULT 'sdkwork-cloudrouter',
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  name_en TEXT,
  description TEXT,
  sort_order BIGINT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT ux_documents_category_slug UNIQUE (tenant_id, app_key, slug)
);

CREATE TABLE IF NOT EXISTS documents_tag (
  id UUID PRIMARY KEY,
  tenant_id BIGINT NOT NULL,
  app_key TEXT NOT NULL DEFAULT 'sdkwork-cloudrouter',
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT ux_documents_tag_slug UNIQUE (tenant_id, app_key, slug)
);

CREATE TABLE IF NOT EXISTS documents_document_tag (
  tenant_id BIGINT NOT NULL,
  document_id UUID NOT NULL REFERENCES documents_document (id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES documents_tag (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (document_id, tag_id)
);
`,
);

writeTextIfMissing(
  "tests/fixtures/database/sqlite/ddl/baseline/0001_documents_baseline.sql",
  `-- SDKWork Documents baseline DDL (sqlite)
CREATE TABLE IF NOT EXISTS documents_document (
  id TEXT PRIMARY KEY NOT NULL,
  tenant_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_documents_document_tenant ON documents_document (tenant_id);

CREATE TABLE IF NOT EXISTS documents_document_revision (
  id TEXT PRIMARY KEY NOT NULL,
  tenant_id INTEGER NOT NULL,
  document_id TEXT NOT NULL,
  locale TEXT NOT NULL,
  slug TEXT,
  drive_space_id TEXT,
  drive_node_id TEXT,
  content_checksum_sha256 TEXT,
  content_version INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_documents_document_revision_document
  ON documents_document_revision (tenant_id, document_id, content_version DESC);

CREATE TABLE IF NOT EXISTS documents_category (
  id TEXT PRIMARY KEY NOT NULL,
  tenant_id INTEGER NOT NULL,
  app_key TEXT NOT NULL DEFAULT 'sdkwork-cloudrouter',
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  name_en TEXT,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS documents_tag (
  id TEXT PRIMARY KEY NOT NULL,
  tenant_id INTEGER NOT NULL,
  app_key TEXT NOT NULL DEFAULT 'sdkwork-cloudrouter',
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS documents_document_tag (
  tenant_id INTEGER NOT NULL,
  document_id TEXT NOT NULL,
  tag_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (document_id, tag_id)
);
`,
);

const seedLocales = ["zh-CN", "en-US", "ja-JP", "de-DE", "fr-FR", "ru-RU", "ko-KR"];
// sha256 of empty content; the canonical checksum for a locale set with no files yet.
const emptyLocaleSetChecksum =
  "sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";

writeJsonIfMissing("database/seeds/seed.manifest.json", {
  schemaVersion: 1,
  kind: "sdkwork.database.seed",
  defaultLocale: "zh-CN",
  supportedLocales: seedLocales,
  activeLocales: ["zh-CN", "en-US"],
  profiles: {
    minimal: {
      common: [],
      locales: {
        "zh-CN": [],
      },
    },
    standard: {
      common: ["common/001_bootstrap.sql"],
      locales: {
        "zh-CN": [],
      },
    },
  },
  i18nVersion: "1.0.0",
  fallbackLocale: "zh-CN",
  localeSets: {
    "zh-CN": {
      version: "1.0.0",
      required: true,
      checksum: emptyLocaleSetChecksum,
      files: [],
    },
    "en-US": {
      version: "1.0.0",
      required: false,
      checksum: emptyLocaleSetChecksum,
      files: [],
    },
  },
});
writeText(
  "database/seeds/common/001_bootstrap.sql",
  `-- sdkwork-documents standard bootstrap seed
-- Tenant-scoped documents data is created at runtime; this seed keeps the profile non-empty.
SELECT 1;
`,
);
writeText("database/drift/policy.yaml", "drift_policy_version: 1\nmode: observe\n");

writeTextIfMissing(
  "database/README.md",
  `# Documents Database Module

Canonical authoritative-server lifecycle assets for \`sdkwork-documents\` under \`DATABASE_FRAMEWORK_SPEC.md\`.

- \`databaseRole\`: \`authoritative-server\`
- \`moduleId\`: \`documents\`
- \`serviceCode\`: \`DOCUMENTS\`
- \`owner\`: \`documents-platform\`
- \`tablePrefix\`: \`documents_\`
- \`contract tables\`: 3, listed in \`contract/schema.yaml\`
- \`engine\`: PostgreSQL only
- \`autoMigrate\`: disabled by default

SQLite is not part of this authoritative database root. Any embedded SQLite adapter is non-authoritative and must own a separate \`client-local\` lifecycle contract before production use.

## Layout

1. \`database/ddl/baseline/postgres/0001_documents_baseline.sql\` is the greenfield PostgreSQL DDL snapshot.
2. \`database/migrations/postgres/\` contains versioned incremental migrations with explicit lock, timeout, rollback, and transaction metadata.
3. \`database/seeds/\` contains common and locale-aware initialization data.
4. \`database/drift/\` declares non-mutating drift policy.

## Initialization state

This module is in initialization state per \`DATABASE_FRAMEWORK_SPEC.md\` section 7.5.

- \`baselineStrategy\`: \`baseline-plus-migrations\`
- Primary baseline: \`ddl/baseline/postgres/0001_documents_baseline.sql\` (immutable bootstrap anchor; not the complete active table inventory by itself)
- Ordered migrations: none yet — \`migrations/postgres/\` is empty until the contract evolves. A fresh install applies the baseline followed by the ordered migrations, so the baseline and the migration files jointly define the contract.
- Seeds: \`common/001_bootstrap.sql\` plus the \`zh-CN\` default locale; \`en-US\` is declared active and the remaining locales are reserved placeholders per section 8.1.
- Consolidation level: baseline is current; no migration has been folded into it and no tracked migration has been rewritten.

## Commands

\`\`\`bash
pnpm run db:validate
pnpm run db:materialize:contract
pnpm run db:plan
pnpm run db:init
pnpm run db:migrate
pnpm run db:seed
pnpm run db:status
pnpm run db:drift:check
\`\`\`

\`db:validate\` runs the canonical validator \`../sdkwork-specs/tools/check-database-framework-standard.mjs\`.

Runtime services MUST create pools through \`sdkwork-database-sqlx\` and register \`DefaultDatabaseModule\` at bootstrap via \`sdkwork-documents-database-host\`.

## Related specifications

- \`DATABASE_FRAMEWORK_SPEC.md\` — database module layout, initialization state, governance.
- \`DATABASE_SPEC.md\` — relational data, naming, and table authority rules.
- \`MIGRATION_SPEC.md\` — schema version migration records and compatibility windows.
`,
);
writeText(
  "database/migrations/postgres/README.md",
  "# PostgreSQL migrations\n\nAdd versioned SQL files using `{version}_{name}.up.sql` and matching `{version}_{name}.down.sql`.\n",
);
writeText(
  "tests/fixtures/database/sqlite/migrations/README.md",
  "# SQLite migrations\n\nAdd versioned SQL files using `{version}_{name}.up.sql` and matching `{version}_{name}.down.sql`.\n",
);
writeText(
  "database/ddl/baseline/postgres/README.md",
  "# PostgreSQL baseline DDL\n\nBaseline snapshots for bootstrap review before versioned migrations are split out.\n",
);
writeText(
  "tests/fixtures/database/sqlite/ddl/baseline/README.md",
  "# SQLite baseline DDL\n\nOptional full baseline snapshots when `baselineStrategy` is not `migrations-only`.\n",
);
writeText(
  "database/ddl/generated/README.md",
  "# Generated DDL\n\nContract-derived DDL output. Do not hand-edit unless your workflow explicitly allows it.\n",
);
writeText(
  "database/fixtures/README.md",
  "# Database fixtures\n\nNon-production SQL or data files for local verification and tests.\n",
);
writeText(
  "database/seeds/common/README.md",
  "# Common seeds\n\nShared seed SQL referenced from `seeds/seed.manifest.json`.\n",
);
writeText(
  "database/seeds/locales/README.md",
  "# Locale seeds\n\nLocale-specific seed SQL referenced from `seeds/seed.manifest.json`.\n",
);
for (const locale of seedLocales) {
  writeText(
    `database/seeds/locales/${locale}/README.md`,
    `# ${locale} locale seeds\n\nAdd locale-specific seed SQL referenced from \`seeds/seed.manifest.json\`.\n`,
  );
}

writeText(
  "docs/schema-registry/README.md",
  "# Documents schema registry\n\nSee `database/contract/schema.yaml` for authoritative table contract.\n",
);
writeText(
  "docs/schema-registry/tables/001-documents-core.yaml",
  `module: documents
owner: sdkwork-documents
table: documents_document
description: Primary document record
`,
);

writeTextIfMissing(
  "docs/superpowers/specs/2026-06-20-documents-architecture-design.md",
  `# SDKWork Documents Architecture Design

## Scope
Documents service for structured document storage, retrieval, and publishing.

## Open API Contract Draft
Public read surfaces under ${openPrefix}.

## App API Contract Draft
Authenticated app surfaces under ${appPrefix}.

## Backend API Contract Draft
Operator surfaces under ${backendPrefix}.

## Database And Storage Design
Tables use documents_ prefix: documents_document, documents_document_revision,
documents_category, documents_tag, documents_document_tag, and the developer catalog tables
(documents_catalog_*, documents_api_*, documents_sdk_*).

## Framework Integration
- sdkwork-web-framework for HTTP *-api surfaces
- sdkwork-database for lifecycle SPI
- sdkwork-utils for cross-language utility helpers (id, validation)
- sdkwork-discovery deferred until RPC services exist
`,
);

const readmeDirs = [
  "apis/README.md",
  "apps/README.md",
  "crates/README.md",
  "sdks/README.md",
  "deployments/docker/README.md",
  "deployments/kubernetes/README.md",
  "deployments/runbooks/README.md",
  "etc/configs/README.md",
  "scripts/README.md",
  "docs/README.md",
  "tests/README.md",
  "database/README.md",
  "examples/README.md",
  "jobs/README.md",
  "tools/README.md",
  "plugins/README.md",
  "specs/README.md",
  "apis/open-api/content/documents/README.md",
  "apis/app-api/content/documents/README.md",
  "apis/backend-api/content/documents/README.md",
  "apis/rpc/README.md",
  ".sdkwork/README.md",
  ".sdkwork/skills/README.md",
  ".sdkwork/plugins/README.md",
];

for (const rel of readmeDirs) {
  if (!fs.existsSync(path.join(root, rel))) {
    writeText(rel, `# ${path.basename(path.dirname(rel)) || rel}\n\nOwner: ${owner}\n`);
  }
}

console.log("Documents phase1 contracts materialized.");
