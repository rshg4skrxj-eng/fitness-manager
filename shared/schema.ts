import { pgTable, text, integer, boolean, real } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Clients table
export const clients = pgTable("clients", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  whatsapp: text("whatsapp").notNull(),
  age: integer("age"),
  notes: text("notes"),
});

export const clientsRelations = relations(clients, ({ many }) => ({
  routines: many(routines),
  dayAssignments: many(dayAssignments),
  weekControls: many(weekControls),
  attendances: many(attendances),
}));

export const insertClientSchema = createInsertSchema(clients).omit({ id: true });
export type Client = typeof clients.$inferSelect;
export type InsertClient = z.infer<typeof insertClientSchema>;

// Routines table
export const routines = pgTable("routines", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  clientId: text("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
});

export const routinesRelations = relations(routines, ({ one, many }) => ({
  client: one(clients, { fields: [routines.clientId], references: [clients.id] }),
  exercises: many(exercises),
}));

export const insertRoutineSchema = createInsertSchema(routines).omit({ id: true });
export type Routine = typeof routines.$inferSelect;
export type InsertRoutine = z.infer<typeof insertRoutineSchema>;

// Exercises table - weights stored as JSON arrays
export const exercises = pgTable("exercises", {
  id: text("id").primaryKey(),
  routineId: text("routine_id").notNull().references(() => routines.id, { onDelete: "cascade" }),
  name: text("name").notNull().default(""),
  sets: integer("sets").notNull().default(3),
  reps: integer("reps").notNull().default(10),
  weights1: text("weights1").default("[null]"), // JSON array string
  weights2: text("weights2").default("[null]"),
  weights3: text("weights3").default("[null]"),
  weights4: text("weights4").default("[null]"),
  order: integer("order").notNull().default(0),
});

export const exercisesRelations = relations(exercises, ({ one }) => ({
  routine: one(routines, { fields: [exercises.routineId], references: [routines.id] }),
}));

export const insertExerciseSchema = createInsertSchema(exercises).omit({ id: true });
export type Exercise = typeof exercises.$inferSelect;
export type InsertExercise = z.infer<typeof insertExerciseSchema>;

// Day assignments table
export const dayAssignments = pgTable("day_assignments", {
  id: text("id").primaryKey(),
  clientId: text("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
  day: text("day").notNull(),
  routineId: text("routine_id").references(() => routines.id, { onDelete: "set null" }),
});

export const dayAssignmentsRelations = relations(dayAssignments, ({ one }) => ({
  client: one(clients, { fields: [dayAssignments.clientId], references: [clients.id] }),
  routine: one(routines, { fields: [dayAssignments.routineId], references: [routines.id] }),
}));

export const insertDayAssignmentSchema = createInsertSchema(dayAssignments).omit({ id: true });
export type DayAssignment = typeof dayAssignments.$inferSelect;
export type InsertDayAssignment = z.infer<typeof insertDayAssignmentSchema>;

// Week controls table
export const weekControls = pgTable("week_controls", {
  id: text("id").primaryKey(),
  clientId: text("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
  startDate: text("start_date").notNull(),
  endDate: text("end_date"),
  currentWeek: integer("current_week").notNull().default(1),
  isActive: boolean("is_active").notNull().default(true),
});

export const weekControlsRelations = relations(weekControls, ({ one, many }) => ({
  client: one(clients, { fields: [weekControls.clientId], references: [clients.id] }),
  attendances: many(attendances),
}));

export const insertWeekControlSchema = createInsertSchema(weekControls).omit({ id: true });
export type WeekControl = typeof weekControls.$inferSelect;
export type InsertWeekControl = z.infer<typeof insertWeekControlSchema>;

// Attendances table
export const attendances = pgTable("attendances", {
  id: text("id").primaryKey(),
  clientId: text("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
  weekControlId: text("week_control_id").notNull(),
  date: text("date").notNull(),
  routineId: text("routine_id"),
  attended: boolean("attended").notNull().default(false),
});

export const attendancesRelations = relations(attendances, ({ one }) => ({
  client: one(clients, { fields: [attendances.clientId], references: [clients.id] }),
  weekControl: one(weekControls, { fields: [attendances.weekControlId], references: [weekControls.id] }),
}));

export const insertAttendanceSchema = createInsertSchema(attendances).omit({ id: true });
export type Attendance = typeof attendances.$inferSelect;
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;

// Days of the week constant
export const DAYS_OF_WEEK = [
  { key: "lunes", label: "Lunes" },
  { key: "martes", label: "Martes" },
  { key: "miercoles", label: "Miércoles" },
  { key: "jueves", label: "Jueves" },
  { key: "viernes", label: "Viernes" },
  { key: "sabado", label: "Sábado" },
  { key: "domingo", label: "Domingo" },
] as const;

export type DayKey = typeof DAYS_OF_WEEK[number]["key"];
