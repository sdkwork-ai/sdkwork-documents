-- sdkwork:migration
-- id: 0008_documents_retire_legacy_revision_audit
-- engine: postgres
-- module: sdkwork-documents
-- purpose: Retire the legacy documents_revision and documents_audit_log tables.
--   The active document center stores immutable publish history in
--   documents_document_revision; no runtime reader or writer referenced the
--   legacy tables after the Drive-backed revision model landed.
-- reversible: false
-- rollback: forward-fix
-- transactional: true
-- lock: exclusive
-- lock_timeout: 2s
-- statement_timeout: 30s

BEGIN;

DROP TABLE IF EXISTS documents_revision;
DROP TABLE IF EXISTS documents_audit_log;

COMMIT;
