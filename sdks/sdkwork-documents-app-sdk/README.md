# sdkwork-documents-app-sdk

Owner: sdkwork-documents
Authority: sdkwork-documents-app-api

<!-- sdkwork:sdk-docs:start -->
<!-- sdkwork-docs:hash=c16d8d1b34dd6a7ee00047548319378d8c38191bcd4a189bb5b2b8e35f7fcfdb template=1 -->
## SDK Capability Reference (Generated)

> Generated from `sdk-manifest.json`, `specs/component.spec.json`, and the family OpenAPI contract by `sdkwork-specs/tools/sync-sdk-docs.mjs`. Do not edit this block by hand; run the sync command after regenerating the SDK.

### Contract

| Fact | Value |
| --- | --- |
| Title | SDKWork Documents App API SDK |
| SDK family | `sdkwork-documents-app-sdk` |
| SDK owner | `sdkwork-documents` |
| API authority | `sdkwork-documents-app-api` |
| Surface | `app-api` |
| API prefix | `/app/v3/api` |
| Protocol | `http-openapi` |
| Auth | anonymous, dual-token |
| Primary client | `SdkworkDocumentsAppClient` |
| License | `AGPL-3.0-or-later` |

### Resource Operations

| Resource | Action | HTTP | Auth | Call path | Summary |
| --- | --- | --- | --- | --- | --- |
| `documents` | `list` | `GET /app/v3/api/documents` | dual-token | `documents.list` | - |
| `documents` | `create` | `POST /app/v3/api/documents` | dual-token | `documents.create` | - |
| `documents` | `retrieve` | `GET /app/v3/api/documents/{documentId}` | dual-token | `documents.retrieve` | - |
| `documents` | `update` | `PATCH /app/v3/api/documents/{documentId}` | dual-token | `documents.update` | - |
| `documents` | `delete` | `DELETE /app/v3/api/documents/{documentId}` | dual-token | `documents.delete` | Delete one document |
| `documents.sdkReference` | `archivesCreate` | `POST /app/v3/api/sdk_reference/archives` | dual-token | `documents.sdkReference.archivesCreate` | - |
| `documents.sdkReference` | `documentationCreate` | `POST /app/v3/api/sdk_reference/documentation` | dual-token | `documents.sdkReference.documentationCreate` | - |
| `developerCatalog` | `overviewRetrieve` | `GET /app/v3/api/developer_catalog/overview` | dual-token | `developerCatalog.overviewRetrieve` | Developer catalog overview and facets |
| `developerCatalog` | `categoriesList` | `GET /app/v3/api/developer_catalog/categories` | dual-token | `developerCatalog.categoriesList` | Developer catalog categories |
| `developerCatalog` | `languagesList` | `GET /app/v3/api/developer_catalog/languages` | dual-token | `developerCatalog.languagesList` | SDK language catalog |
| `developerCatalog` | `apisList` | `GET /app/v3/api/developer_catalog/apis` | dual-token | `developerCatalog.apisList` | List API surfaces across the SDKWork workspace |
| `developerCatalog` | `apiRetrieve` | `GET /app/v3/api/developer_catalog/apis/{surfaceId}` | dual-token | `developerCatalog.apiRetrieve` | Retrieve one API surface |
| `developerCatalog` | `apiSchemaRetrieve` | `GET /app/v3/api/developer_catalog/apis/{surfaceId}/schema` | dual-token | `developerCatalog.apiSchemaRetrieve` | Retrieve the stored OpenAPI document for one API surface |
| `developerCatalog` | `apiOperationsList` | `GET /app/v3/api/developer_catalog/apis/{surfaceId}/operations` | dual-token | `developerCatalog.apiOperationsList` | List normalized operations for one API surface |
| `developerCatalog` | `sdksList` | `GET /app/v3/api/developer_catalog/sdks` | dual-token | `developerCatalog.sdksList` | List generated SDK families across the SDKWork workspace |
| `developerCatalog` | `sdkRetrieve` | `GET /app/v3/api/developer_catalog/sdks/{sdkId}` | dual-token | `developerCatalog.sdkRetrieve` | Retrieve one SDK family with its language releases |
| `documents` | `publicList` | `GET /app/v3/api/documents/public` | anonymous | `documents.publicList` | List published documents for public delivery |
| `documents` | `publicRetrieve` | `GET /app/v3/api/documents/public/{documentRef}` | anonymous | `documents.publicRetrieve` | Read one published document by slug or id |
| `documents` | `driveBinding` | `PATCH /app/v3/api/documents/{documentId}/drive_binding` | dual-token | `documents.driveBinding` | Bind or clear the Drive node that stores this document body |
| `revisions.revision` | `list` | `GET /app/v3/api/documents/{documentId}/revisions` | dual-token | `revisions.revision.list` | List Drive-backed published revisions |
| `documentIdentity.identity` | `retrieve` | `GET /app/v3/api/documents/{documentId}/identity` | dual-token | `documentIdentity.identity.retrieve` | Read editable public identity |
| `documentIdentity.identity` | `update` | `PATCH /app/v3/api/documents/{documentId}/identity` | dual-token | `documentIdentity.identity.update` | Update locale and slug |
| `revisions.revision` | `retrieve` | `GET /app/v3/api/documents/{documentId}/revisions/{revisionId}/content` | dual-token | `revisions.revision.retrieve` | Read one revision body |
| `revisions.revision` | `restore` | `POST /app/v3/api/documents/{documentId}/revisions/{revisionId}/restore` | dual-token | `revisions.revision.restore` | Restore a revision as a new version |
| `documentOverview.overview` | `list` | `GET /app/v3/api/documents/overview` | dual-token | `documentOverview.overview.list` | List document center rows with status, locale, slug, and updated time |
| `documentCategories.categories` | `list` | `GET /app/v3/api/documents/categories` | dual-token | `documentCategories.categories.list` | List document categories |
| `documentCategories.categories` | `create` | `POST /app/v3/api/documents/categories` | dual-token | `documentCategories.categories.create` | Create a document category |
| `documentCategories.categories` | `update` | `PATCH /app/v3/api/documents/categories/{categoryId}` | dual-token | `documentCategories.categories.update` | Update a document category |
| `documentCategories.categories` | `delete` | `DELETE /app/v3/api/documents/categories/{categoryId}` | dual-token | `documentCategories.categories.delete` | Delete a document category |
| `documentTags.tags` | `list` | `GET /app/v3/api/documents/tags` | dual-token | `documentTags.tags.list` | List reusable document tags |
| `documentTaxonomy.taxonomy` | `retrieve` | `GET /app/v3/api/documents/{documentId}/taxonomy` | dual-token | `documentTaxonomy.taxonomy.retrieve` | Read document category and tags |
| `documentTaxonomy.taxonomy` | `update` | `PATCH /app/v3/api/documents/{documentId}/taxonomy` | dual-token | `documentTaxonomy.taxonomy.update` | Update document category and tags |

### Language Packages

| Language | Package | Install | Workspace | Status |
| --- | --- | --- | --- | --- |
| TypeScript | `@sdkwork/documents-app-sdk` | `npm install @sdkwork/documents-app-sdk` | `sdkwork-documents-app-sdk-typescript` | materialized |

### Dependency SDKs

No dependency SDKs declared (`sdkDependencies: []`).

### Agent And Machine Entrypoints

- [AGENTS.md](AGENTS.md) — agent integration guide
- [sdk-capabilities.json](sdk-capabilities.json) — machine-readable capability index
- [documents-app-sdk-integration/SKILL.md](skills/documents-app-sdk-integration/SKILL.md) — integration skill (declared in [skills/README.md](skills/README.md))
- Generated language READMEs: `sdkwork-documents-app-sdk-typescript/generated/server-openapi/README.md`

### Regenerate And Verify

Run from the repository root:

```bash
node ../sdkwork-specs/tools/sync-sdk-docs.mjs --repo .
node ../sdkwork-specs/tools/check-sdk-docs-standard.mjs --repo .
```

### License

`AGPL-3.0-or-later` — see repository [LICENSE](../../LICENSE).
<!-- sdkwork:sdk-docs:end -->
