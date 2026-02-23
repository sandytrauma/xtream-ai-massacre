import { pgTable, serial, text, timestamp, varchar, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const discussions = pgTable("discussions", {
  id: serial("id").primaryKey(),
  topic: text("topic").notNull(),
  status: varchar("status", { length: 20 }).default("active"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  discussionId: integer("discussion_id").references(() => discussions.id),
  sender: varchar("sender", { length: 50 }).notNull(), 
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const discussionsRelations = relations(discussions, ({ many }) => ({
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  discussion: one(discussions, {
    fields: [messages.discussionId],
    references: [discussions.id],
  }),
}));