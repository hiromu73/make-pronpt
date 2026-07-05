import { pgTable, uuid, text, timestamp, serial, integer, jsonb } from "drizzle-orm/pg-core";

export type SessionContext = {
  when?: string;
  where?: string;
  who?: string;
  what?: string;
  why?: string;
  how?: string;
  role?: string;
  outputFormat?: string;
  referenceInfo?: string;
  answerLength?: string;
  answerLevel?: string;
};

export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title"),
  initialInput: text("initial_input").notNull(),
  context: jsonb("context").$type<SessionContext>(),
  provider: text("provider").notNull(),
  model: text("model").notNull(),
  status: text("status").notNull().default("in_progress"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Kept for old free-text sessions created before the switch to clarifyQuestions; no longer written to.
export const messages = pgTable("messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id")
    .notNull()
    .references(() => sessions.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  sequence: serial("sequence"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const clarifyQuestions = pgTable("clarify_questions", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id")
    .notNull()
    .references(() => sessions.id, { onDelete: "cascade" }),
  sequence: integer("sequence").notNull(),
  question: text("question").notNull(),
  options: jsonb("options").notNull().$type<string[]>(),
  selectedOptions: jsonb("selected_options").$type<string[]>(),
  freeTextAnswer: text("free_text_answer"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const generatedPrompts = pgTable("generated_prompts", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id")
    .notNull()
    .references(() => sessions.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  provider: text("provider").notNull(),
  model: text("model").notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Session = typeof sessions.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type ClarifyQuestion = typeof clarifyQuestions.$inferSelect;
export type GeneratedPrompt = typeof generatedPrompts.$inferSelect;
