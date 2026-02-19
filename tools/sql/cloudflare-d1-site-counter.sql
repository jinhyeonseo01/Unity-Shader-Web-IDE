CREATE TABLE IF NOT EXISTS site_table (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site_key TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS site_counter_total (
  site_id INTEGER PRIMARY KEY,
  total_visits INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  FOREIGN KEY (site_id) REFERENCES site_table(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS site_counter_daily (
  site_id INTEGER NOT NULL,
  day TEXT NOT NULL,
  visits INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (site_id, day),
  FOREIGN KEY (site_id) REFERENCES site_table(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_site_counter_daily_day
ON site_counter_daily(day);
