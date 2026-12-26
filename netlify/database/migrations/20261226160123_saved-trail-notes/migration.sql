-- Saved research trail, notes, posts, events, queries and Watch baselines.
-- One shared workspace behind the site's SSO gate.

CREATE TABLE "trail_cases" (
	"id" serial PRIMARY KEY,
	"t" text NOT NULL,
	"r" text NOT NULL DEFAULT '',
	"n" text NOT NULL DEFAULT '',
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "trail_comm" (
	"id" serial PRIMARY KEY,
	"t" text NOT NULL,
	"n" text NOT NULL DEFAULT '',
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "trail_events" (
	"id" serial PRIMARY KEY,
	"t" text NOT NULL,
	"w" text NOT NULL DEFAULT '',
	"w2" text NOT NULL DEFAULT '',
	"c" text NOT NULL DEFAULT '',
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "trail_queries" (
	"id" serial PRIMARY KEY,
	"t" text NOT NULL,
	"w" text NOT NULL DEFAULT '',
	"g" integer NOT NULL DEFAULT 0,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "watch" (
	"act" text PRIMARY KEY,
	"seen_at" text NOT NULL DEFAULT '',
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
