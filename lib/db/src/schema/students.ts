import { pgTable, serial, text, integer, numeric, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const placementStatusEnum = pgEnum("placement_status", ["placed", "unplaced", "in_progress"]);

export const studentsTable = pgTable("students", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  degree: text("degree").notNull(),
  department: text("department").notNull(),
  graduationYear: integer("graduation_year").notNull(),
  cgpa: numeric("cgpa", { precision: 4, scale: 2 }),
  resumeLink: text("resume_link"),
  placementStatus: placementStatusEnum("placement_status").notNull().default("unplaced"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertStudentSchema = createInsertSchema(studentsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Student = typeof studentsTable.$inferSelect;
