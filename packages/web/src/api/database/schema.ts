import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// Rooms
export const rooms = sqliteTable("rooms", {
  id: text("id").primaryKey(),
  hostId: text("host_id").notNull(),
  phase: text("phase", {
    enum: ["lobby", "story", "individual", "group_discuss", "result"],
  })
    .notNull()
    .default("lobby"),
  groupRanking: text("group_ranking"), // JSON array of item ids in order
  createdAt: integer("created_at")
    .notNull()
    .default(sql`(unixepoch())`),
});

// Players in a room
export const players = sqliteTable("players", {
  id: text("id").primaryKey(),
  roomId: text("room_id")
    .notNull()
    .references(() => rooms.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  individualRanking: text("individual_ranking"), // JSON array of item ids in order
  submittedIndividual: integer("submitted_individual", { mode: "boolean" })
    .notNull()
    .default(false),
  score: integer("score"), // calculated score vs expert
  groupScore: integer("group_score"),
  createdAt: integer("created_at")
    .notNull()
    .default(sql`(unixepoch())`),
});
