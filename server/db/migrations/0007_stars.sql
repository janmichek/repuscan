-- Favorites per signing-in wallet.
--
-- A star is only a preference, so the connected address is the key: no
-- signature proves ownership and nothing here is trusted for scoring. Agent
-- ids stay numeric strings; owner and reviewer ids are lowercased addresses.

CREATE TABLE IF NOT EXISTS stars (
  address TEXT NOT NULL CHECK (address ~ '^0x[0-9a-f]{40}$'),
  kind TEXT NOT NULL CHECK (kind IN ('agent', 'owner', 'reviewer')),
  chain_id INTEGER NOT NULL CHECK (chain_id > 0),
  id TEXT NOT NULL CHECK (char_length(id) BETWEEN 1 AND 120),
  label TEXT NOT NULL DEFAULT '' CHECK (char_length(label) <= 500),
  image TEXT CHECK (image IS NULL OR char_length(image) <= 2000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (address, kind, chain_id, id)
);
