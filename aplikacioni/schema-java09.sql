-- Ekzekutohet në Neon SQL Editor pas schema-java05.sql.
-- Një preferim unik për secilin përdorues dhe udhëtim.
CREATE TABLE IF NOT EXISTS preferimet (
  github_id TEXT NOT NULL
    REFERENCES profilet(github_id) ON DELETE CASCADE,
  udhetim_id INTEGER NOT NULL
    REFERENCES udhetimet(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (github_id, udhetim_id)
);
