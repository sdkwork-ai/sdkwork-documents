-- SDKWork Documents baseline DDL (sqlite)
CREATE TABLE IF NOT EXISTS documents_document (
  id TEXT PRIMARY KEY NOT NULL,
  tenant_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft',
  app_key TEXT NOT NULL DEFAULT 'sdkwork-cloudrouter',
  slug TEXT,
  locale TEXT NOT NULL DEFAULT 'zh-CN',
  summary TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'policy',
  sort_order INTEGER NOT NULL DEFAULT 0,
  published_at TEXT,
  drive_space_id TEXT,
  drive_node_id TEXT,
  drive_content_version INTEGER NOT NULL DEFAULT 0,
  content_source TEXT NOT NULL DEFAULT 'database',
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
