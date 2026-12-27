-- sdkwork:migration
-- id: 0007_documents_reference_indexes
-- engine: postgres
-- module: documents
-- purpose: Revert the reference/FK supporting indexes.
-- reversible: true
-- rollback: down-migration
-- transactional: false
-- lock: share-update-exclusive (DROP INDEX CONCURRENTLY does not block reads/writes)
-- lock_timeout: 5s
-- statement_timeout: 60min

SET lock_timeout = '5s';
SET statement_timeout = '60min';

DROP INDEX CONCURRENTLY IF EXISTS idx_documents_api_surface_module_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_documents_api_schema_surface_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_documents_api_operation_surface_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_documents_api_surface_category_surface_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_documents_sdk_family_module_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_documents_sdk_release_sdk_family_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_documents_sdk_category_sdk_family_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_documents_document_revision_document_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_documents_document_tag_tag_id;
