import { z } from "zod";

// Client schema
export const clientSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "El nombre es requerido"),
  whatsapp: z.string().min(1, "El número de WhatsApp es requerido"),
  age: z.coerce.number().optional(),
  notes: z.string().optional(),
});

export const insertClientSchema = clientSchema.omit({ id: true }).extend({
  age: z.union([z.coerce.number(), z.undefined()]).optional(),
});
export type Client = z.infer<typeof clientSchema>;
export type InsertClient = z.infer<typeof insertClientSchema>;

// Exercise schema with 4 weight columns (for 8 weeks, 2 weeks per column)
export const exerciseSchema = z.object({
  id: z.string(),
  routineId: z.string(),
  name: z.string().default(""),
  sets: z.coerce.number().min(1).default(3),
  reps: z.coerce.number().min(1).default(10),
  weight1: z.coerce.number().optional(), // Semanas 1-2
  weight2: z.coerce.number().optional(), // Semanas 3-4
  weight3: z.coerce.number().optional(), // Semanas 5-6
  weight4: z.coerce.number().optional(), // Semanas 7-8
  order: z.coerce.number().default(0),
});

export const insertExerciseSchema = exerciseSchema.omit({ id: true }).extend({
  sets: z.coerce.number().min(1).default(3),
  reps: z.coerce.number().min(1).default(10),
  weight1: z.union([z.coerce.number(), z.undefined(), z.null()]).optional().transform(v => v ?? undefined),
  weight2: z.union([z.coerce.number(), z.undefined(), z.null()]).optional().transform(v => v ?? undefined),
  weight3: z.union([z.coerce.number(), z.undefined(), z.null()]).optional().transform(v => v ?? undefined),
  weight4: z.union([z.coerce.number(), z.undefined(), z.null()]).optional().transform(v => v ?? undefined),
  order: z.coerce.number().default(0),
});
export type Exercise = z.infer<typeof exerciseSchema>;
export type InsertExercise = z.infer<typeof insertExerciseSchema>;

// Routine schema
export const routineSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "El nombre de la rutina es requerido"),
  clientId: z.string(),
});

export const insertRoutineSchema = routineSchema.omit({ id: true });
export type Routine = z.infer<typeof routineSchema>;
export type InsertRoutine = z.infer<typeof insertRoutineSchema>;

// Day assignment - which routine is assigned to which day
export const dayAssignmentSchema = z.object({
  id: z.string(),
  clientId: z.string(),
  day: z.enum(["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"]),
  routineId: z.string().nullable(),
});

export const insertDayAssignmentSchema = dayAssignmentSchema.omit({ id: true });
export type DayAssignment = z.infer<typeof dayAssignmentSchema>;
export type InsertDayAssignment = z.infer<typeof insertDayAssignmentSchema>;

// Week control - tracks the current training cycle
export const weekControlSchema = z.object({
  id: z.string(),
  clientId: z.string(),
  startDate: z.string(), // ISO date string
  endDate: z.string().nullable(), // null if still active
  currentWeek: z.number().min(1).max(8).default(1),
  isActive: z.boolean().default(true),
});

export const insertWeekControlSchema = weekControlSchema.omit({ id: true });
export type WeekControl = z.infer<typeof weekControlSchema>;
export type InsertWeekControl = z.infer<typeof insertWeekControlSchema>;

// Attendance record
export const attendanceSchema = z.object({
  id: z.string(),
  clientId: z.string(),
  weekControlId: z.string(),
  date: z.string(), // ISO date string
  routineId: z.string().nullable(),
  attended: z.boolean().default(false),
});

export const insertAttendanceSchema = attendanceSchema.omit({ id: true });
export type Attendance = z.infer<typeof attendanceSchema>;
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;

// Days of the week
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

// Legacy user types (keeping for compatibility)
export interface User {
  id: string;
  username: string;
  password: string;
}

export interface InsertUser {
  username: string;
  password: string;
}
