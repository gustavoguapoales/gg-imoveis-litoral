-- "Avise-me de novos imóveis": interesse de clientes (visível só no painel).
CREATE TABLE alertas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token TEXT NOT NULL UNIQUE,          -- usado no link para cancelar
  nome TEXT NOT NULL,
  email TEXT,
  whatsapp TEXT,
  finalidade TEXT,                     -- venda / aluguel / NULL = tanto faz
  cidade TEXT,                         -- NULL = qualquer
  tipo TEXT,                           -- NULL = qualquer
  preco_max INTEGER,                   -- NULL = sem limite
  ativo INTEGER NOT NULL DEFAULT 1,
  ip TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now')),
  cancelado_em TEXT
);
-- Cada imóvel avisa cada pessoa uma vez só.
CREATE TABLE alertas_avisos (
  alerta_id INTEGER NOT NULL,
  ref TEXT NOT NULL,
  em TEXT NOT NULL DEFAULT (datetime('now')),
  cliente_avisado_em TEXT,             -- quando o Gustavo avisou a pessoa (WhatsApp/e-mail)
  PRIMARY KEY (alerta_id, ref)
);
-- Limite contra abuso dos formulários públicos (avise-me e anunciar).
CREATE TABLE envios_site (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ip TEXT NOT NULL,
  tipo TEXT NOT NULL,
  em TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX envios_site_ip ON envios_site(ip, tipo, em);
