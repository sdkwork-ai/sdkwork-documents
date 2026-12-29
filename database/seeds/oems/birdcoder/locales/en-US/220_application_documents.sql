-- sdkwork:seed
-- 220_application_documents.sql - BirdCoder application policies and support pages.
-- Idempotent: stable ids plus the (tenant, app, locale, slug) unique index keep re-runs safe.
-- Published rows resolve at /docs/{slug} on the first boot of a fresh installation.

INSERT INTO documents_document
  (id, tenant_id, app_key, slug, locale, title, summary, body, category, sort_order, status, published_at)
VALUES
  ('9a2d6e4b-1c7f-4b83-a5d2-6e9f3c8b7a21', 100001, 'sdkwork-birdcoder2', 'privacy', 'en-US',
   'Privacy Policy',
   'How BirdCoder collects, uses, protects, and shares information.',
   '<h2>Scope</h2><p>This policy covers the BirdCoder desktop client, web console, public API, and generated SDKs. For standalone deployments the operator is the data controller and SDKWork acts as a processor.</p><h2>Information we collect</h2><ul><li>Account and identity: name, email, phone, organization and tenant identifiers, role.</li><li>Authentication and security: sign-in time, session identifier, IP address, device type, security events.</li><li>Usage and billing: plan, credits, invoices, masked payment method.</li><li>API and model call metadata: request identifier, selected model, token counts, latency, error codes.</li><li>Prompts, completions, files, and support communications you submit.</li></ul><h2>Purposes and legal bases</h2><p>We process data to provide and operate the service, authenticate and route requests, meter and bill usage, prevent abuse, support customers, and meet legal obligations, based on contract performance, legitimate interests, consent, and legal duties.</p><h2>Prompts and model providers</h2><p>Request content is transmitted to the model provider you select and is governed by that provider terms. SDKWork does not use your prompts or completions to train foundation models, does not sell them, and does not disclose them to other customers. Persistent request logging is off by default.</p><h2>Sharing and subprocessors</h2><p>We share only the data needed with hosting, payment, communications, security, and model provider subprocessors under data processing agreements. We do not sell personal data.</p><h2>Retention and security</h2><p>Account data is kept while the account is active and deleted within 30 days after closure. API metadata is kept for 30 days by default, security audit events for 180 days, and billing records for 7 years where tax law requires. We protect data with TLS, encryption at rest, prefix-only API keys, least-privilege access, and administrative audit logs.</p><h2>Your rights</h2><p>You may request access, correction, deletion, export, or restriction at privacy@birdcoder.com. We respond within 30 days, and you may also complain to your local data protection authority.</p><h2>Changes and contact</h2><p>We give at least 30 days notice of material changes through the console or email. Contact: privacy@birdcoder.com.</p>',
   'policy', 10, 'published', NOW()),

('c7d3a9f2-6e41-4b8d-9a5c-1f7e2d6b4a43', 100001, 'sdkwork-birdcoder2', 'terms', 'en-US',
   'Terms of Service',
   'The agreement between you and SDKWork for access to BirdCoder.',
   '<h2>Acceptance</h2><p>By creating an account, calling the API, or otherwise using the service, you agree to these terms. A signed order form, enterprise agreement, or data processing agreement controls where it conflicts.</p><h2>Accounts and eligibility</h2><p>The service is for business use. You must be at least 16 years old, provide accurate information, protect your credentials, and remain responsible for activity under them.</p><h2>Acceptable use</h2><ul><li>Do not use the service for unlawful activity, fraud, harassment, or malware.</li><li>Do not access systems without authorization, bypass rate limits or quotas, or reverse engineer the service.</li><li>Do not violate the usage policies of the model provider you select.</li></ul><h2>License and intellectual property</h2><p>You retain ownership of input and output subject to applicable law and model provider terms. SDKWork owns the service, software, documentation, and trademarks, and grants you a non-exclusive, non-transferable license to use the client and SDKs within the permitted scope.</p><h2>Third-party models</h2><p>Models are operated by third-party providers, and availability, pricing, and output quality may change. Generated output may be inaccurate, so review it before relying on it.</p><h2>Fees</h2><p>API keys are confidential. Keep them out of client code and public repositories. You are responsible for usage and charges under your keys. Credits are prepaid and non-refundable except where law or a written agreement requires.</p><h2>Termination and liability</h2><p>You may stop using the service at any time. We may suspend or terminate access for material breach, non-payment, or security risk. To the extent permitted by law, our aggregate liability is limited to the fees you paid in the 12 months before the claim.</p><h2>Contact</h2><p>Questions about these terms: legal@birdcoder.com.</p>',
   'policy', 20, 'published', NOW()),

('d2a7c5e9-3f84-4b6a-8c1d-5e9f2a7b6c65', 100001, 'sdkwork-birdcoder2', 'support', 'en-US',
   'Support',
   'How to reach BirdCoder support, expected response times, and what to include.',
   '<h2>Getting help</h2><p>For installation, sign-in, model, or client issues, check the document center FAQ first. If the problem remains, contact support@birdcoder.com.</p><h2>Include in your request</h2><ul><li>BirdCoder version, operating system, and installation method.</li><li>Tenant and registered app ID (copy them from the About page).</li><li>Time of occurrence, reproduction steps, expected and actual results.</li><li>Error codes or log excerpts with tokens, keys, and personal data removed.</li></ul><h2>Response times</h2><p>First response within 24 hours on business days; multi-user outages are prioritized. Enterprise customers follow the service levels in their agreement.</p><h2>Security and privacy</h2><p>Do not include access tokens, API keys, or full conversation content in a ticket. Report security issues to security@birdcoder.com.</p><h2>Status and updates</h2><p>Release notes and planned maintenance are announced in the console and by email. Contact: support@birdcoder.com.</p>',
   'support', 5, 'published', NOW())
ON CONFLICT (tenant_id, app_key, locale, slug) WHERE slug IS NOT NULL
DO UPDATE SET
  title = EXCLUDED.title,
  summary = EXCLUDED.summary,
  body = EXCLUDED.body,
  category = EXCLUDED.category,
  sort_order = EXCLUDED.sort_order,
  status = EXCLUDED.status,
  published_at = EXCLUDED.published_at,
  updated_at = NOW();
