import { doublePrecision, integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const planets = pgTable('planets', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  massKg: doublePrecision('mass_kg').notNull(),
  temperatureCelsius: integer('temperature_celsius').notNull(),
})

// One row per client. Fixed window: reset when window_start is older than the limit window.
export const rateLimit = pgTable('rate_limit', {
  clientKey: text('client_key').primaryKey(),
  windowStart: timestamp('window_start', { withTimezone: true }).notNull().defaultNow(),
  count: integer('count').notNull().default(1),
})

export const trailCases = pgTable('trail_cases', {
  id: serial('id').primaryKey(),
  t: text('t').notNull(),
  r: text('r').notNull().default(''),
  n: text('n').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const trailComm = pgTable('trail_comm', {
  id: serial('id').primaryKey(),
  t: text('t').notNull(),
  n: text('n').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const trailEvents = pgTable('trail_events', {
  id: serial('id').primaryKey(),
  t: text('t').notNull(),
  w: text('w').notNull().default(''),
  w2: text('w2').notNull().default(''),
  c: text('c').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const trailQueries = pgTable('trail_queries', {
  id: serial('id').primaryKey(),
  t: text('t').notNull(),
  w: text('w').notNull().default(''),
  g: integer('g').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const watch = pgTable('watch', {
  act: text('act').primaryKey(),
  seenAt: text('seen_at').notNull().default(''),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})
