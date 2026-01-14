import {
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
  getExercisesByRoutine(routineId: string): Promise<Exercise[]>;
  getExercise(id: string): Promise<Exercise | undefined>;
  createExercise(exercise: InsertExercise): Promise<Exercise>;
  updateExercise(id: string, exercise: Partial<InsertExercise>): Promise<Exercise | undefined>;
  deleteExercise(id: string): Promise<boolean>;
  replaceExercises(routineId: string, exercises: Omit<Exercise, "id">[]): Promise<Exercise[]>;
  getExercisesByClient(clientId: string): Promise<Record<string, Exercise[]>>;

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

export class MemStorage implements IStorage {
  private clients: Map<string, Client>;
  private routines: Map<string, Routine>;
  private exercises: Map<string, Exercise>;
  private dayAssignments: Map<string, DayAssignment>;
  private weekControls: Map<string, WeekControl>;
  private attendances: Map<string, Attendance>;

  constructor() {
    this.clients = new Map();
    this.routines = new Map();
    this.exercises = new Map();
    this.dayAssignments = new Map();
    this.weekControls = new Map();
    this.attendances = new Map();
  }

  // Clients
  async getClients(): Promise<Client[]> {
    return Array.from(this.clients.values());
  }

  async getClient(id: string): Promise<Client | undefined> {
    return this.clients.get(id);
  }

  async createClient(insertClient: InsertClient): Promise<Client> {
    const id = randomUUID();
    const client: Client = { ...insertClient, id };
    this.clients.set(id, client);
    return client;
  }

  async updateClient(id: string, updates: Partial<InsertClient>): Promise<Client | undefined> {
    const client = this.clients.get(id);
    if (!client) return undefined;
    const updated = { ...client, ...updates };
    this.clients.set(id, updated);
    return updated;
  }

  async deleteClient(id: string): Promise<boolean> {
    // Delete related data
    const routines = await this.getRoutinesByClient(id);
    for (const routine of routines) {
      await this.deleteRoutine(routine.id);
    }

    // Delete day assignments
    for (const [key, assignment] of this.dayAssignments) {
      if (assignment.clientId === id) {
        this.dayAssignments.delete(key);
      }
    }

    // Delete week controls
    for (const [key, control] of this.weekControls) {
      if (control.clientId === id) {
        this.weekControls.delete(key);
      }
    }

    // Delete attendances
    for (const [key, attendance] of this.attendances) {
      if (attendance.clientId === id) {
        this.attendances.delete(key);
      }
    }

    return this.clients.delete(id);
  }

  // Routines
  async getRoutines(): Promise<Routine[]> {
    return Array.from(this.routines.values());
  }

  async getRoutinesByClient(clientId: string): Promise<Routine[]> {
    return Array.from(this.routines.values()).filter((r) => r.clientId === clientId);
  }

  async getRoutine(id: string): Promise<Routine | undefined> {
    return this.routines.get(id);
  }

  async createRoutine(insertRoutine: InsertRoutine): Promise<Routine> {
    const id = randomUUID();
    const routine: Routine = { ...insertRoutine, id };
    this.routines.set(id, routine);
    return routine;
  }

  async updateRoutine(id: string, updates: Partial<InsertRoutine>): Promise<Routine | undefined> {
    const routine = this.routines.get(id);
    if (!routine) return undefined;
    const updated = { ...routine, ...updates };
    this.routines.set(id, updated);
    return updated;
  }

  async deleteRoutine(id: string): Promise<boolean> {
    // Delete exercises
    for (const [key, exercise] of this.exercises) {
      if (exercise.routineId === id) {
        this.exercises.delete(key);
      }
    }
    return this.routines.delete(id);
  }

  // Exercises
  async getExercisesByRoutine(routineId: string): Promise<Exercise[]> {
    return Array.from(this.exercises.values())
      .filter((e) => e.routineId === routineId)
      .sort((a, b) => a.order - b.order);
  }

  async getExercise(id: string): Promise<Exercise | undefined> {
    return this.exercises.get(id);
  }

  async createExercise(insertExercise: InsertExercise): Promise<Exercise> {
    const id = randomUUID();
    const exercise: Exercise = { ...insertExercise, id };
    this.exercises.set(id, exercise);
    return exercise;
  }

  async updateExercise(id: string, updates: Partial<InsertExercise>): Promise<Exercise | undefined> {
    const exercise = this.exercises.get(id);
    if (!exercise) return undefined;
    const updated = { ...exercise, ...updates };
    this.exercises.set(id, updated);
    return updated;
  }

  async deleteExercise(id: string): Promise<boolean> {
    return this.exercises.delete(id);
  }

  async replaceExercises(routineId: string, exercises: any[]): Promise<Exercise[]> {
    // Delete existing exercises
    for (const [key, exercise] of this.exercises) {
      if (exercise.routineId === routineId) {
        this.exercises.delete(key);
      }
    }

    // Helper to parse weight arrays
    const parseWeights = (weights: any): (number | null)[] => {
      if (!weights) return [null];
      if (Array.isArray(weights)) {
        return weights.map((w: any) => w != null ? (typeof w === 'number' ? w : parseFloat(w)) : null);
      }
      // Legacy single value support
      if (typeof weights === 'number') return [weights];
      if (typeof weights === 'string') return [parseFloat(weights) || null];
      return [null];
    };

    // Create new exercises with proper typing and ordering
    const created: Exercise[] = [];
    for (let i = 0; i < exercises.length; i++) {
      const id = randomUUID();
      const ex = exercises[i];
      const exercise: Exercise = {
        id,
        routineId,
        name: ex.name || "",
        sets: typeof ex.sets === 'number' ? ex.sets : parseInt(ex.sets) || 3,
        reps: typeof ex.reps === 'number' ? ex.reps : parseInt(ex.reps) || 10,
        weights1: parseWeights(ex.weights1),
        weights2: parseWeights(ex.weights2),
        weights3: parseWeights(ex.weights3),
        weights4: parseWeights(ex.weights4),
        order: i,
      };
      this.exercises.set(id, exercise);
      created.push(exercise);
    }

    return created;
  }

  async getExercisesByClient(clientId: string): Promise<Record<string, Exercise[]>> {
    const routines = await this.getRoutinesByClient(clientId);
    const result: Record<string, Exercise[]> = {};
    
    for (const routine of routines) {
      result[routine.id] = await this.getExercisesByRoutine(routine.id);
    }
    
    return result;
  }

  // Day Assignments
  async getDayAssignmentsByClient(clientId: string): Promise<DayAssignment[]> {
    return Array.from(this.dayAssignments.values()).filter((a) => a.clientId === clientId);
  }

  async setDayAssignment(
    clientId: string,
    day: string,
    routineId: string | null
  ): Promise<DayAssignment> {
    const key = `${clientId}-${day}`;
    const existing = this.dayAssignments.get(key);

    if (existing) {
      const updated = { ...existing, routineId };
      this.dayAssignments.set(key, updated);
      return updated;
    }

    const assignment: DayAssignment = {
      id: randomUUID(),
      clientId,
      day: day as any,
      routineId,
    };
    this.dayAssignments.set(key, assignment);
    return assignment;
  }

  // Week Control
  async getWeekControls(): Promise<WeekControl[]> {
    return Array.from(this.weekControls.values());
  }

  async getWeekControlByClient(clientId: string): Promise<WeekControl | undefined> {
    return Array.from(this.weekControls.values()).find(
      (wc) => wc.clientId === clientId && wc.isActive
    );
  }

  async startWeekControl(clientId: string): Promise<WeekControl> {
    // Stop any existing active control
    for (const [key, control] of this.weekControls) {
      if (control.clientId === clientId && control.isActive) {
        this.weekControls.set(key, { ...control, isActive: false, endDate: new Date().toISOString() });
      }
    }

    const id = randomUUID();
    const weekControl: WeekControl = {
      id,
      clientId,
      startDate: new Date().toISOString(),
      endDate: null,
      currentWeek: 1,
      isActive: true,
    };
    this.weekControls.set(id, weekControl);
    return weekControl;
  }

  async stopWeekControl(clientId: string): Promise<WeekControl | undefined> {
    for (const [key, control] of this.weekControls) {
      if (control.clientId === clientId && control.isActive) {
        const updated = { ...control, isActive: false, endDate: new Date().toISOString() };
        this.weekControls.set(key, updated);
        return updated;
      }
    }
    return undefined;
  }

  async updateWeekControl(id: string, updates: Partial<WeekControl>): Promise<WeekControl | undefined> {
    const control = this.weekControls.get(id);
    if (!control) return undefined;
    const updated = { ...control, ...updates };
    this.weekControls.set(id, updated);
    return updated;
  }

  // Attendances
  async getAttendances(): Promise<Attendance[]> {
    return Array.from(this.attendances.values());
  }

  async getAttendancesByClient(clientId: string): Promise<Attendance[]> {
    return Array.from(this.attendances.values()).filter((a) => a.clientId === clientId);
  }

  async toggleAttendance(
    clientId: string,
    date: string,
    routineId: string | null
  ): Promise<Attendance> {
    const weekControl = await this.getWeekControlByClient(clientId);
    const weekControlId = weekControl?.id ?? "";

    const key = `${clientId}-${date}`;
    const existing = Array.from(this.attendances.values()).find(
      (a) => a.clientId === clientId && a.date === date
    );

    if (existing) {
      const updated = { ...existing, attended: !existing.attended, routineId };
      this.attendances.set(existing.id, updated);
      return updated;
    }

    const attendance: Attendance = {
      id: randomUUID(),
      clientId,
      weekControlId,
      date,
      routineId,
      attended: true,
    };
    this.attendances.set(attendance.id, attendance);
    return attendance;
  }
}

export const storage = new MemStorage();
