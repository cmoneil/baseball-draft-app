-- Run this in the Supabase SQL editor before seeding.
-- Creates four tables to store player/prospect data that was previously hardcoded in App.jsx.

CREATE TABLE IF NOT EXISTS prospects (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE,
  pos         TEXT,
  org         TEXT,
  law_rank    INT  NOT NULL DEFAULT 0,
  espn_rank   INT  NOT NULL DEFAULT 0,
  bp_rank     INT  NOT NULL DEFAULT 0,
  bpd_rank    INT  NOT NULL DEFAULT 0,
  taken       BOOLEAN NOT NULL DEFAULT FALSE,
  taken_by    TEXT
);

CREATE TABLE IF NOT EXISTS dynasty_players (
  id                SERIAL PRIMARY KEY,
  rank              INT,
  name              TEXT NOT NULL UNIQUE,
  team              TEXT,
  pos               TEXT,
  sec_pos           TEXT,
  age               NUMERIC(5, 2),
  eta               TEXT,
  bp_prospect_rank  INT,
  is_prospect       BOOLEAN NOT NULL DEFAULT FALSE
);

-- One row per (player, rank_type) pair, e.g. ("Elly De La Cruz", "SSRank", 2)
CREATE TABLE IF NOT EXISTS position_rankings (
  id           SERIAL PRIMARY KEY,
  player_name  TEXT NOT NULL,
  rank_type    TEXT NOT NULL,   -- e.g. 'CRank', '1BRank', 'SSRank', 'OFRank', 'RHPRank', 'LHPRank', 'DHRank'
  rank_value   INT  NOT NULL,
  UNIQUE (player_name, rank_type)
);

CREATE TABLE IF NOT EXISTS blurbs (
  id           SERIAL PRIMARY KEY,
  player_name  TEXT NOT NULL,
  source       TEXT NOT NULL,   -- 'espn' or 'law'
  text         TEXT NOT NULL,
  UNIQUE (player_name, source)
);

-- Row Level Security: allow public reads (the anon key used in the browser can SELECT).
-- Writes are blocked for the anon key; use the service role key in the seed script.
ALTER TABLE prospects         ENABLE ROW LEVEL SECURITY;
ALTER TABLE dynasty_players   ENABLE ROW LEVEL SECURITY;
ALTER TABLE position_rankings ENABLE ROW LEVEL SECURITY;
ALTER TABLE blurbs            ENABLE ROW LEVEL SECURITY;

CREATE POLICY "allow public read" ON prospects         FOR SELECT USING (true);
CREATE POLICY "allow public read" ON dynasty_players   FOR SELECT USING (true);
CREATE POLICY "allow public read" ON position_rankings FOR SELECT USING (true);
CREATE POLICY "allow public read" ON blurbs            FOR SELECT USING (true);
