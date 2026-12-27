-- sdkwork:migration
-- id: 0007_documents_reference_indexes
-- engine: postgres
-- module: documents
-- purpose: Add leading supporting indexes for foreign-key/reference columns
--   (DATABASE_SPEC.md section 10.1, DB180) so parent mutations and joins do not
--   scan child tables.
-- reversible: true
-- rollback: down-migration
-- transactional: false
-- lock: share-update-exclusive (concurrent builds; does not block reads/writes)
-- lock_timeout: 5s
-- statement_timeout: 60min
--
-- Run each statement outside a transaction (CREATE INDEX CONCURRENTLY is
-- rejected inside one). An interrupted build may leave an invalid index; drop
-- that exact invalid index and rerun.

SET lock_timeout = '5s';
SET statement_timeout = '60min';

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_documents_api_surface_module_id
    ON documents_api_surface (module_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_documents_api_schema_surface_id
    ON documents_api_schema (surface_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_documents_api_operation_surface_id
    ON documents_api_operation (surface_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_documents_api_surface_category_surface_id
    ON documents_api_surface_category (surface_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_documents_sdk_family_module_id
    ON documents_sdk_family (module_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_documents_sdk_release_sdk_family_id
    ON documents_sdk_release (sdk_family_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_documents_sdk_category_sdk_family_id
    ON documents_sdk_category (sdk_family_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_documents_document_revision_document_id
    ON documents_document_revision (document_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_documents_document_tag_tag_id
    ON documents_document_tag (tag_id);
