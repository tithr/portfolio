CREATE TABLE IF NOT EXISTS beta_list (
  email TEXT PRIMARY KEY,
  lang TEXT NOT NULL,
  consent_text TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE TABLE IF NOT EXISTS visitas (
  id TEXT PRIMARY KEY, dia TEXT NOT NULL, hora INTEGER NOT NULL, pagina TEXT, site TEXT, origem TEXT,
  utm_source TEXT, utm_medium TEXT, utm_campaign TEXT, pais TEXT, estado TEXT, aparelho TEXT, navegador TEXT, versao_ios TEXT,
  idioma TEXT, largura INTEGER, carregou_ms INTEGER,
  segundos INTEGER NOT NULL DEFAULT 0, rolagem INTEGER NOT NULL DEFAULT 0, secoes TEXT NOT NULL DEFAULT '', acoes TEXT NOT NULL DEFAULT '', resumos INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS visitas_dia ON visitas (dia);
CREATE TABLE IF NOT EXISTS visitas_dia_total (dia TEXT PRIMARY KEY, n INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS painel (k TEXT PRIMARY KEY, v TEXT NOT NULL, expira TEXT);
CREATE TABLE IF NOT EXISTS painel_sessao (h TEXT PRIMARY KEY, expira TEXT NOT NULL);
