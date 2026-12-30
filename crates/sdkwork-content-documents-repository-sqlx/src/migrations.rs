/// Consolidated module baseline for the authoritative PostgreSQL schema.
///
/// The crate-local migration files under `migrations/` are historical and
/// deprecated; the active schema is provisioned from the module baseline and
/// its ordered application-root migrations.
pub const POSTGRES_DOCUMENTS_MODULE_BASELINE: &str =
    include_str!("../../../database/ddl/baseline/postgres/0001_documents_baseline.sql");

pub const POSTGRES_MIGRATIONS: &[&str] = &[POSTGRES_DOCUMENTS_MODULE_BASELINE];
