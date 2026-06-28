import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, boolean, jsonb, timestamp } from 'drizzle-orm/pg-core';

// Define the 'users' table
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define the 'day_logs' table with a foreign key to 'users'
export const dayLogs = pgTable('day_logs', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  dayIndex: integer('day_index').notNull(), // 0 to 83
  dateStr: text('date_str').notNull(), // YYYY-MM-DD
  habits: jsonb('habits').notNull(), // JSON mapping for 12 habits
  readingBook: text('reading_book').default(''),
  readingNote: text('reading_note').default(''),
  sketchImage: text('sketch_image').default(''),
  sketchType: text('sketch_type').default('none'),
  designNote: text('design_note').default(''),
  designImage: text('design_image').default(''),
  observationNote: text('observation_note').default(''),
  reflectionJournal: jsonb('reflection_journal').notNull(), // JSON for journal notes
  workforceNote: text('workforce_note').default(''),
  isCompleted: boolean('is_completed').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define the 'weekly_logs' table with a foreign key to 'users'
export const weeklyLogs = pgTable('weekly_logs', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  weekIndex: integer('week_index').notNull(), // 0 to 11
  projectNotes: text('project_notes').default(''),
  projectImage: text('project_image').default(''),
  score: integer('score').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define relationships
export const usersRelations = relations(users, ({ many }) => ({
  dayLogs: many(dayLogs),
  weeklyLogs: many(weeklyLogs),
}));

export const dayLogsRelations = relations(dayLogs, ({ one }) => ({
  user: one(users, {
    fields: [dayLogs.userId],
    references: [users.id],
  }),
}));

export const weeklyLogsRelations = relations(weeklyLogs, ({ one }) => ({
  user: one(users, {
    fields: [weeklyLogs.userId],
    references: [users.id],
  }),
}));
