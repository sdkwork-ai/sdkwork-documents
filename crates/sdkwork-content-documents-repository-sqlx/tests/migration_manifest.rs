use sdkwork_content_documents_repository_sqlx::migrations::POSTGRES_DOCUMENTS_MODULE_BASELINE;

const REQUIRED_TABLES: [&str; 6] = [
    "documents_document",
    "documents_document_revision",
    "documents_category",
    "documents_tag",
    "documents_document_tag",
    "documents_catalog_sync",
];

const REQUIRED_INDEXES: [&str; 17] = [
    "idx_documents_document_tenant",
    "uq_documents_document_public_slug",
    "idx_documents_document_published",
    "idx_documents_document_drive_binding",
    "idx_documents_document_locale_slug",
    "idx_documents_document_revision_document",
    "idx_documents_document_revision_drive_node",
    "idx_documents_document_tag_tag",
    "idx_documents_api_surface_module_id",
    "idx_documents_api_schema_surface_id",
    "idx_documents_api_operation_surface_id",
    "idx_documents_api_surface_category_surface_id",
    "idx_documents_sdk_family_module_id",
    "idx_documents_sdk_release_sdk_family_id",
    "idx_documents_sdk_category_sdk_family_id",
    "idx_documents_document_revision_document_id",
    "idx_documents_document_tag_tag_id",
];

#[test]
fn module_baseline_declares_active_document_tables_and_indexes() {
    for table in REQUIRED_TABLES {
        assert!(
            table.starts_with("documents_"),
            "table name must use documents_ prefix: {table}"
        );
        assert!(
            POSTGRES_DOCUMENTS_MODULE_BASELINE.contains(table),
            "module baseline must declare table {table}"
        );
    }
    for index in REQUIRED_INDEXES {
        assert!(
            POSTGRES_DOCUMENTS_MODULE_BASELINE.contains(index),
            "module baseline must declare index {index}"
        );
    }
}

#[test]
fn module_baseline_does_not_reintroduce_retired_legacy_tables() {
    assert!(
        !POSTGRES_DOCUMENTS_MODULE_BASELINE.contains("CREATE TABLE IF NOT EXISTS documents_revision"),
        "legacy documents_revision table must stay retired"
    );
    assert!(
        !POSTGRES_DOCUMENTS_MODULE_BASELINE.contains("CREATE TABLE IF NOT EXISTS documents_audit_log"),
        "legacy documents_audit_log table must stay retired"
    );
}
