-- Append-only moderation events: the latest decision wins. An empty history
-- shows every original score, including scores earned before this migration.
CREATE TABLE moderation (
 seq INTEGER PRIMARY KEY AUTOINCREMENT,
 target_type TEXT NOT NULL CHECK (target_type IN ('score','nick')),
 target TEXT NOT NULL,
 disabled INTEGER NOT NULL CHECK (disabled IN (0,1)),
 reason TEXT NOT NULL,
 changed_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX moderation_target ON moderation(target_type,target,seq DESC);
--> statement-breakpoint
CREATE TABLE score_starts (id TEXT PRIMARY KEY, nickname TEXT NOT NULL, started_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX score_starts_by_name ON score_starts(nickname,started_at);
--> statement-breakpoint
CREATE INDEX score_starts_by_time ON score_starts(started_at);
--> statement-breakpoint
CREATE INDEX incomplete_expiry ON runs(expires_at) WHERE submitted_at IS NULL;
--> statement-breakpoint
CREATE INDEX score_submissions ON runs(submitted_at DESC) WHERE completed=1;
--> statement-breakpoint
CREATE INDEX classic_rank ON runs(season,score DESC,hits ASC,elapsed_ms ASC,submitted_at ASC,id ASC) WHERE mode='classic' AND completed=1;
--> statement-breakpoint
CREATE INDEX classic_best ON runs(season,nickname,score DESC,hits ASC,elapsed_ms ASC,submitted_at ASC,id ASC) WHERE mode='classic' AND completed=1;
--> statement-breakpoint
CREATE INDEX angel_rank ON runs(season,hits ASC,best_combo DESC,submitted_at ASC,id ASC) WHERE mode='angel' AND completed=1;
--> statement-breakpoint
CREATE INDEX angel_best ON runs(season,nickname,hits ASC,best_combo DESC,submitted_at ASC,id ASC) WHERE mode='angel' AND completed=1;
--> statement-breakpoint
CREATE INDEX late_rank ON runs(season,remaining_ms DESC,elapsed_ms ASC,hits ASC,submitted_at ASC,id ASC) WHERE mode='late' AND completed=1;
--> statement-breakpoint
CREATE INDEX late_best ON runs(season,nickname,remaining_ms DESC,elapsed_ms ASC,hits ASC,submitted_at ASC,id ASC) WHERE mode='late' AND completed=1;
--> statement-breakpoint
CREATE INDEX history_rank ON runs(season,pairs DESC,tokens DESC,hits ASC,elapsed_ms ASC,submitted_at ASC,id ASC) WHERE mode='history' AND completed=1;
--> statement-breakpoint
CREATE INDEX history_best ON runs(season,nickname,pairs DESC,tokens DESC,hits ASC,elapsed_ms ASC,submitted_at ASC,id ASC) WHERE mode='history' AND completed=1;
