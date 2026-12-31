# sdkwork-documents-backend-sdk

Owner: sdkwork-documents
Authority: sdkwork-documents-backend-api

<!-- sdkwork:sdk-docs:start -->
<!-- sdkwork-docs:hash=ead5541f9ddd202ada0382a4c70004a5910254253565f0ebe28e98269ed74e0b template=1 -->
## SDK Capability Reference (Generated)

> Generated from `sdk-manifest.json`, `specs/component.spec.json`, and the family OpenAPI contract by `sdkwork-specs/tools/sync-sdk-docs.mjs`. Do not edit this block by hand; run the sync command after regenerating the SDK.

### Contract

| Fact | Value |
| --- | --- |
| Title | SDKWork Documents Backend API SDK |
| SDK family | `sdkwork-documents-backend-sdk` |
| SDK owner | `sdkwork-documents` |
| API authority | `sdkwork-documents-backend-api` |
| Surface | `backend-api` |
| API prefix | `/backend/v3/api` |
| Protocol | `http-openapi` |
| Auth | dual-token |
| Primary client | `SdkworkDocumentsBackendClient` |
| License | `AGPL-3.0-or-later` |

### Resource Operations

| Resource | Action | HTTP | Auth | Call path | Summary |
| --- | --- | --- | --- | --- | --- |
| `documents` | `list` | `GET /backend/v3/api/documents` | dual-token | `documents.list` | - |
| `documents` | `create` | `POST /backend/v3/api/documents` | dual-token | `documents.create` | - |
| `documents` | `retrieve` | `GET /backend/v3/api/documents/{documentId}` | dual-token | `documents.retrieve` | - |
| `documents` | `update` | `PATCH /backend/v3/api/documents/{documentId}` | dual-token | `documents.update` | - |
| `documents` | `delete` | `DELETE /backend/v3/api/documents/{documentId}` | dual-token | `documents.delete` | - |

### Language Packages

| Language | Package | Install | Workspace | Status |
| --- | --- | --- | --- | --- |
| TypeScript | `@sdkwork/documents-backend-sdk` | `npm install @sdkwork/documents-backend-sdk` | `sdkwork-documents-backend-sdk-typescript` | materialized |

### Dependency SDKs

No dependency SDKs declared (`sdkDependencies: []`).

### Agent And Machine Entrypoints

- [AGENTS.md](AGENTS.md) — agent integration guide
- [sdk-capabilities.json](sdk-capabilities.json) — machine-readable capability index
- [documents-backend-sdk-integration/SKILL.md](skills/documents-backend-sdk-integration/SKILL.md) — integration skill (declared in [skills/README.md](skills/README.md))
- Generated language READMEs: `sdkwork-documents-backend-sdk-typescript/generated/server-openapi/README.md`

### Regenerate And Verify

Run from the repository root:

```bash
node ../sdkwork-specs/tools/sync-sdk-docs.mjs --repo .
node ../sdkwork-specs/tools/check-sdk-docs-standard.mjs --repo .
```

### License

`AGPL-3.0-or-later` — see repository [LICENSE](../../LICENSE).
<!-- sdkwork:sdk-docs:end -->
