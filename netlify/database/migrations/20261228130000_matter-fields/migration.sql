-- Matter fields on the saved case rows: court, role, stage, next date,
-- checklist and chronology.

ALTER TABLE "trail_cases"
	ADD COLUMN "court" text NOT NULL DEFAULT '',
	ADD COLUMN "role" text NOT NULL DEFAULT '',
	ADD COLUMN "stage" text NOT NULL DEFAULT 'prep',
	ADD COLUMN "nextd" text NOT NULL DEFAULT '',
	ADD COLUMN "checks" text NOT NULL DEFAULT '[]',
	ADD COLUMN "log" text NOT NULL DEFAULT '[]';
