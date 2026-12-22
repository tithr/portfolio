CREATE TABLE IF NOT EXISTS beta_list (
  email TEXT PRIMARY KEY,
  lang TEXT NOT NULL,
  consent_text TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
