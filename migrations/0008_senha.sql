-- Troca de senha do painel pelo próprio site ("Esqueci minha senha").
-- config: senha_hash (substitui o segredo PAINEL_SENHA_HASH quando existe) e sessoes_desde (logins anteriores deixam de valer).
CREATE TABLE config (
  chave TEXT PRIMARY KEY,
  valor TEXT NOT NULL,
  atualizado_em TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Links enviados por e-mail: guardamos só o hash do código, válido por 30 minutos e uma única vez.
CREATE TABLE senha_tokens (
  hash TEXT PRIMARY KEY,
  expira TEXT NOT NULL,
  usado INTEGER NOT NULL DEFAULT 0,
  ip TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);
