-- One short-lived, bounded snapshot per invite. Never touches public run records.
CREATE TABLE race_rooms (
  code TEXT PRIMARY KEY,
  revision TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  snapshot TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX race_rooms_expiry ON race_rooms(expires_at);
