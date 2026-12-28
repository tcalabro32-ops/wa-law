-- Fundraiser fields on the saved query rows: organiser, money raised, deadline,
-- state, budget lines, updates and the donation link.

ALTER TABLE "trail_queries"
	ADD COLUMN "org" text NOT NULL DEFAULT '',
	ADD COLUMN "raised" integer NOT NULL DEFAULT 0,
	ADD COLUMN "due" text NOT NULL DEFAULT '',
	ADD COLUMN "state" text NOT NULL DEFAULT 'open',
	ADD COLUMN "budget" text NOT NULL DEFAULT '[]',
	ADD COLUMN "updates" text NOT NULL DEFAULT '[]',
	ADD COLUMN "link" text NOT NULL DEFAULT '';
