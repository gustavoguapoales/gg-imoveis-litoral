-- Endereços antigos de imóveis que mudaram de endereço (slug): o site redireciona para o atual.
CREATE TABLE redirecionamentos (
  de TEXT PRIMARY KEY,
  ref TEXT NOT NULL,
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);
