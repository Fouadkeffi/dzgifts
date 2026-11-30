import { relations } from "drizzle-orm";
import {
  index,
  integer,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const submissions = pgTable(
  "submissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    phoneE164: varchar("phone_e164", { length: 16 }).notNull(),
    countryCode: varchar("country_code", { length: 2 }).notNull().default("DZ"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("submissions_phone_e164_key").on(table.phoneE164)],
);

export const shareProgress = pgTable("share_progress", {
  submissionId: uuid("submission_id")
    .primaryKey()
    .references(() => submissions.id, { onDelete: "cascade" }),
  steps: integer("steps").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const shareEvents = pgTable(
  "share_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    submissionId: uuid("submission_id")
      .notNull()
      .references(() => submissions.id, { onDelete: "cascade" }),
    channel: varchar("channel", { length: 16 }).notNull(),
    step: integer("step").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("share_events_submission_idx").on(table.submissionId)],
);

export const submissionsRelations = relations(submissions, ({ one, many }) => ({
  progress: one(shareProgress, {
    fields: [submissions.id],
    references: [shareProgress.submissionId],
  }),
  events: many(shareEvents),
}));

export const shareProgressRelations = relations(shareProgress, ({ one }) => ({
  submission: one(submissions, {
    fields: [shareProgress.submissionId],
    references: [submissions.id],
  }),
}));

export type Submission = typeof submissions.$inferSelect;
export type ShareProgressRow = typeof shareProgress.$inferSelect;
