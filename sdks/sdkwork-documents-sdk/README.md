# sdkwork-documents-sdk

Owner: sdkwork-documents
Authority: sdkwork-documents-open-api

<!-- sdkwork:sdk-docs:start -->
<!-- sdkwork-docs:hash=12af4c225dfc873f7272d41a02c364959cfb194fe5308c9feb61c20ba2bd5471 template=1 -->
## SDK Capability Reference (Generated)

> Generated from `sdk-manifest.json`, `specs/component.spec.json`, and the family OpenAPI contract by `sdkwork-specs/tools/sync-sdk-docs.mjs`. Do not edit this block by hand; run the sync command after regenerating the SDK.

### Contract

| Fact | Value |
| --- | --- |
| Title | SDKWork Documents Open API SDK |
| SDK family | `sdkwork-documents-sdk` |
| SDK owner | `sdkwork-documents` |
| API authority | `sdkwork-documents-open-api` |
| Surface | `open-api` |
| API prefix | `/doc/v3/api` |
| Protocol | `http-openapi` |
| Auth | api-key |
| Primary client | `SdkworkDocumentsOpenClient` |
| License | `AGPL-3.0-or-later` |

### Resource Operations

| Resource | Action | HTTP | Auth | Call path | Summary |
| --- | --- | --- | --- | --- | --- |
| `documents.capabilities` | `retrieve` | `GET /doc/v3/api/documents/capabilities` | api-key | `documents.capabilities.retrieve` | - |
| `documents` | `list` | `GET /doc/v3/api/documents` | api-key | `documents.list` | - |
| `documents` | `retrieve` | `GET /doc/v3/api/documents/{documentId}` | api-key | `documents.retrieve` | - |

### Language Packages

| Language | Package | Install | Workspace | Status |
| --- | --- | --- | --- | --- |
| TypeScript | `@sdkwork/documents-sdk` | `npm install @sdkwork/documents-sdk` | `sdkwork-documents-sdk-typescript` | materialized |

### Dependency SDKs

No dependency SDKs declared (`sdkDependencies: []`).

### Agent And Machine Entrypoints

- [AGENTS.md](AGENTS.md) — agent integration guide
- [sdk-capabilities.json](sdk-capabilities.json) — machine-readable capability index
- [documents-sdk-integration/SKILL.md](skills/documents-sdk-integration/SKILL.md) — integration skill (declared in [skills/README.md](skills/README.md))
- Generated language READMEs: `sdkwork-documents-sdk-typescript/generated/server-openapi/README.md`

### Regenerate And Verify

Run from the repository root:

```bash
node ../sdkwork-specs/tools/sync-sdk-docs.mjs --repo .
node ../sdkwork-specs/tools/check-sdk-docs-standard.mjs --repo .
```

### License

`AGPL-3.0-or-later` — see repository [LICENSE](../../LICENSE).
<!-- sdkwork:sdk-docs:end -->
