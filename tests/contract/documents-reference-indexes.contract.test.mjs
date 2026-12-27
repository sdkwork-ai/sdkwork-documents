#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const baseline = readFileSync(path.join(ROOT, 'database/ddl/baseline/postgres/0001_documents_baseline.sql'), 'utf8');
const up = readFileSync(path.join(ROOT, 'database/migrations/postgres/0007_documents_reference_indexes.up.sql'), 'utf8');
const down = readFileSync(path.join(ROOT, 'database/migrations/postgres/0007_documents_reference_indexes.down.sql'), 'utf8');
const expected = ["idx_documents_api_surface_module_id","idx_documents_api_schema_surface_id","idx_documents_api_operation_surface_id","idx_documents_api_surface_category_surface_id","idx_documents_sdk_family_module_id","idx_documents_sdk_release_sdk_family_id","idx_documents_sdk_category_sdk_family_id","idx_documents_document_revision_document_id","idx_documents_document_tag_tag_id"];
for (const name of expected) {
  assert.ok(name.length <= 63, `index name too long: ${name}`);
  assert.ok(baseline.includes(`CREATE INDEX IF NOT EXISTS ${name}`), `baseline missing ${name}`);
  assert.ok(up.includes(`CREATE INDEX CONCURRENTLY IF NOT EXISTS ${name}`), `up missing ${name}`);
  assert.ok(down.includes(`DROP INDEX CONCURRENTLY IF EXISTS ${name}`), `down missing ${name}`);
}
process.stdout.write('documents-reference-indexes.contract.test.mjs passed (' + expected.length + ' indexes)\n');
