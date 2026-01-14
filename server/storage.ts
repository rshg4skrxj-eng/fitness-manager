import {
  clients,
  routines,
  exercises,
  dayAssignments,
  weekControls,
  attendances,
  type Client,
  type InsertClient,
  type Routine,
  type InsertRoutine,
  type Exercise,
  type InsertExercise,
  type DayAssignment,
  type InsertDayAssignment,
  type WeekControl,
  type InsertWeekControl,
  type Attendance,
  type InsertAttendance,
} from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // Clients
  getClients(): Promise<Client[]>;
  getClient(id: string): Promise<Client | undefined>;
  createClient(client: InsertClient): Promise<Client>;
  updateClient(id: string, client: Partial<InsertClient>): Promise<Client | undefined>;
  deleteClient(id: string): Promise<boolean>;

  // Routines
  getRoutines(): Promise<Routine[]>;
  getRoutinesByClient(clientId: string): Promise<Routine[]>;
  getRoutine(id: string): Promise<Routine | undefined>;
  createRoutine(routine: InsertRoutine): Promise<Routine>;
  updateRoutine(id: string, routine: Partial<InsertRoutine>): Promise<Routine | undefined>;
  deleteRoutine(id: string): Promise<boolean>;

  // Exercises
  getExercisesByRoutine(routineId: string): Promise<any[]>;
  getExercise(id: string): Promise<Exercise | undefined>;
  createExercise(exercise: InsertExercise): Promise<Exercise>;
  updateExercise(id: string, exercise: Partial<InsertExercise>): Promise<Exercise | undefined>;
  deleteExercise(id: string): Promise<boolean>;
  replaceExercises(routineId: string, exercises: any[]): Promise<any[]>;
  getExercisesByClient(clientId: string): Promise<Record<string, any[]>>;

  // Day Assignments
  getDayAssignmentsByClient(clientId: string): Promise<DayAssignment[]>;
  setDayAssignment(clientId: string, day: string, routineId: string | null): Promise<DayAssignment>;

  // Week Control
  getWeekControls(): Promise<WeekControl[]>;
  getWeekControlByClient(clientId: string): Promise<WeekControl | undefined>;
  startWeekControl(clientId: string): Promise<WeekControl>;
  stopWeekControl(clientId: string): Promise<WeekControl | undefined>;
  updateWeekControl(id: string, updates: Partial<WeekControl>): Promise<WeekControl | undefined>;

  // Attendances
  getAttendances(): Promise<Attendance[]>;
  getAttendancesByClient(clientId: string): Promise<Attendance[]>;
  toggleAttendance(clientId: string, date: string, routineId: string | null): Promise<Attendance>;
}

// Helper to parse weights from JSON string to array
function parseWeights(weightsStr: string | null): (number | null)[] {
  if (!weightsStr) return [null];
  try {
    const parsed = JSON.parse(weightsStr);
    if (Array.isArray(parsed)) return parsed;
    return [null];
  } catch {
    return [null];
  }
}

// Helper to serialize weights array to JSON string
function serializeWeights(weights: any): string {
  if (!weights) return "[null]";
  if (Array.isArray(weights)) {
    return JSON.stringify(weights.map((w: any) => w != null ? (typeof w === 'number' ? w : parseFloat(w)) : null));
  }
  if (typeof weights === 'number') return JSON.stringify([weights]);
  if (typeof weights === 'string') return JSON.stringify([parseFloat(weights) || null]);
  return "[null]";
}

// Transform exercise from DB format to API format
function transformExercise(ex: Exercise): any {
  return {
    ...ex,
    weights1: parseWeights(ex.weights1),
    weights2: parseWeights(ex.weights2),
    weights3: parseWeights(ex.weights3),
    weights4: parseWeights(ex.weights4),
  };
}

export class DatabaseStorage implements IStorage {
  // Clients
  async getClients(): Promise<Client[]> {
    return await db.select().from(clients);
  }

  async getClient(id: string): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client || undefined;
  }

  async createClient(insertClient: InsertClient): Promise<Client> {
    const id = randomUUID();
    const [client] = await db.insert(clients).values({ ...insertClient, id }).returning();
    return client;
  }

  async updateClient(id: string, updates: Partial<InsertClient>): Promise<Client | undefined> {
    const [client] = await db.update(clients).set(updates).where(eq(clients.id, id)).returning();
    return client || undefined;
  }

  async deleteClient(id: string): Promise<boolean> {
    const result = await db.delete(clients).where(eq(clients.id, id)).returning();
    return result.length > 0;
  }

  // Routines
  async getRoutines(): Promise<Routine[]> {
    return await db.select().from(routines);
  }

  async getRoutinesByClient(clientId: string): Promise<Routine[]> {
    return await db.select().from(routines).where(eq(routines.clientId, clientId));
  }

  async getRoutine(id: string): Promise<Routine | undefined> {
    const [routine] = await db.select().from(routines).where(eq(routines.id, id));
    return routine || undefined;
  }

  async createRoutine(insertRoutine: InsertRoutine): Promise<Routine> {
    const id = randomUUID();
    const [routine] = await db.insert(routines).values({ ...insertRoutine, id }).returning();
    return routine;
  }

  async updateRoutine(id: string, updates: Partial<InsertRoutine>): Promise<Routine | undefined> {
    const [routine] = await db.update(routines).set(updates).where(eq(routines.id, id)).returning();
    return routine || undefined;
  }

  async deleteRoutine(id: string): Promise<boolean> {
    const result = await db.delete(routines).where(eq(routines.id, id)).returning();
    return result.length > 0;
  }

  // Exercises
  async getExercisesByRoutine(routineId: string): Promise<any[]> {
    const result = await db.select().from(exercises).where(eq(exercises.routineId, routineId));
    return result.sort((a, b) => a.order - b.order).map(transformExercise);
  }

  async getExercise(id: string): Promise<Exercise | undefined> {
    const [exercise] = await db.select().from(exercises).where(eq(exercises.id, id));
    return exercise || undefined;
  }

  async createExercise(insertExercise: InsertExercise): Promise<Exercise> {
    const id = randomUUID();
    const [exercise] = await db.insert(exercises).values({ ...insertExercise, id }).returning();
    return exercise;
  }

  async updateExercise(id: string, updates: Partial<InsertExercise>): Promise<Exercise | undefined> {
    const [exercise] = await db.update(exercises).set(updates).where(eq(exercises.id, id)).returning();
    return exercise || undefined;
  }

  async deleteExercise(id: string): Promise<boolean> {
    const result = await db.delete(exercises).where(eq(exercises.id, id)).returning();
    return result.length > 0;
  }

  async replaceExercises(routineId: string, newExercises: any[]): Promise<any[]> {
    // Delete existing exercises
    await db.delete(exercises).where(eq(exercises.routineId, routineId));

    // Create new exercises
    const created: any[] = [];
    for (let i = 0; i < newExercises.length; i++) {
      const ex = newExercises[i];
      const id = randomUUID();
      const exercise = {
        id,
        routineId,
        name: ex.name || "",
        sets: typeof ex.sets === 'number' ? ex.sets : parseInt(ex.sets) || 3,
        reps: typeof ex.reps === 'number' ? ex.reps : parseInt(ex.reps) || 10,
        weights1: serializeWeights(ex.weights1),
        weights2: serializeWeights(ex.weights2),
        weights3: serializeWeights(ex.weights3),
        weights4: serializeWeights(ex.weights4),
        order: i,
      };
      const [inserted] = await db.insert(exercises).values(exercise).returning();
      created.push(transformExercise(inserted));
    }

    return created;
  }

  async getExercisesByClient(clientId: string): Promise<Record<string, any[]>> {
    const clientRoutines = await this.getRoutinesByClient(clientId);
    const result: Record<string, any[]> = {};
    
    for (const routine of clientRoutines) {
      result[routine.id] = await this.getExercisesByRoutine(routine.id);
    }
    
    return result;
  }

  // Day Assignments
  async getDayAssignmentsByClient(clientId: string): Promise<DayAssignment[]> {
    return await db.select().from(dayAssignments).where(eq(dayAssignments.clientId, clientId));
  }

  async setDayAssignment(clientId: string, day: string, routineId: string | null): Promise<DayAssignment> {
    const [existing] = await db.select().from(dayAssignments)
      .where(and(eq(dayAssignments.clientId, clientId), eq(dayAssignments.day, day)));

    if (existing) {
      const [updated] = await db.update(dayAssignments)
        .set({ routineId })
        .where(eq(dayAssignments.id, existing.id))
        .returning();
      return updated;
    }

    const id = randomUUID();
    const [assignment] = await db.insert(dayAssignments).values({
      id,
      clientId,
      day,
      routineId,
    }).returning();
    return assignment;
  }

  // Week Control
  async getWeekControls(): Promise<WeekControl[]> {
    return await db.select().from(weekControls);
  }

  async getWeekControlByClient(clientId: string): Promise<WeekControl | undefined> {
    const [control] = await db.select().from(weekControls)
      .where(and(eq(weekControls.clientId, clientId), eq(weekControls.isActive, true)));
    return control || undefined;
  }

  async startWeekControl(clientId: string): Promise<WeekControl> {
    // Stop any existing active control
    await db.update(weekControls)
      .set({ isActive: false, endDate: new Date().toISOString() })
      .where(and(eq(weekControls.clientId, clientId), eq(weekControls.isActive, true)));

    const id = randomUUID();
    const [control] = await db.insert(weekControls).values({
      id,
      clientId,
      startDate: new Date().toISOString(),
      endDate: null,
      currentWeek: 1,
      isActive: true,
    }).returning();
    return control;
  }

  async stopWeekControl(clientId: string): Promise<WeekControl | undefined> {
    const [control] = await db.update(weekControls)
      .set({ isActive: false, endDate: new Date().toISOString() })
      .where(and(eq(weekControls.clientId, clientId), eq(weekControls.isActive, true)))
      .returning();
    return control || undefined;
  }

  async updateWeekControl(id: string, updates: Partial<WeekControl>): Promise<WeekControl | undefined> {
    const [control] = await db.update(weekControls)
      .set(updates)
      .where(eq(weekControls.id, id))
      .returning();
    return control || undefined;
  }

  // Attendances
  async getAttendances(): Promise<Attendance[]> {
    return await db.select().from(attendances);
  }

  async getAttendancesByClient(clientId: string): Promise<Attendance[]> {
    return await db.select().from(attendances).where(eq(attendances.clientId, clientId));
  }

  async toggleAttendance(clientId: string, date: string, routineId: string | null): Promise<Attendance> {
    const weekControl = await this.getWeekControlByClient(clientId);
    const weekControlId = weekControl?.id ?? "";

    const [existing] = await db.select().from(attendances)
      .where(and(eq(attendances.clientId, clientId), eq(attendances.date, date)));

    if (existing) {
      const [updated] = await db.update(attendances)
        .set({ attended: !existing.attended, routineId })
        .where(eq(attendances.id, existing.id))
        .returning();
      return updated;
    }

    const id = randomUUID();
    const [attendance] = await db.insert(attendances).values({
      id,
      clientId,
      weekControlId,
      date,
      routineId,
      attended: true,
    }).returning();
    return attendance;
  }
}

export const storage = new DatabaseStorage();
