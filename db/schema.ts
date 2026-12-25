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
