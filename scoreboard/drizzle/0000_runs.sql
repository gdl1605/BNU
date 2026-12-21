CREATE TABLE runs (
 id TEXT PRIMARY KEY,
 token_hash TEXT NOT NULL,
 nickname TEXT NOT NULL,
 mode TEXT NOT NULL CHECK(mode IN ('classic','angel','late','history')),
 season TEXT NOT NULL DEFAULT 'v5',
 seed INTEGER NOT NULL,
 created_at INTEGER NOT NULL,
 expires_at INTEGER NOT NULL,
 submitted_at INTEGER,
 score INTEGER,
 elapsed_ms INTEGER,
 hits INTEGER,
 tokens INTEGER,
 pairs INTEGER,
 remaining_ms INTEGER,
 best_combo INTEGER,
 completed INTEGER
);
--> statement-breakpoint
CREATE INDEX runs_started ON runs(created_at);
--> statement-breakpoint
CREATE INDEX runs_nick_started ON runs(nickname,created_at);
--> statement-breakpoint
CREATE INDEX runs_leaderboard ON runs(mode,season,submitted_at,nickname);
