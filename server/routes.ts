import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertClientSchema, insertRoutineSchema, insertExerciseSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // ==================== CLIENTS ====================

  // Get all clients
  app.get("/api/clients", async (req, res) => {
    try {
      const clients = await storage.getClients();
      res.json(clients);
    } catch (error) {
      res.status(500).json({ error: "Failed to get clients" });
    }
  });

  // Get single client
  app.get("/api/clients/:id", async (req, res) => {
    try {
      const client = await storage.getClient(req.params.id);
      if (!client) {
        return res.status(404).json({ error: "Client not found" });
      }
      res.json(client);
    } catch (error) {
      res.status(500).json({ error: "Failed to get client" });
    }
  });

  // Create client
  app.post("/api/clients", async (req, res) => {
    try {
      const body = req.body;
      const data = {
        name: body.name,
        whatsapp: body.whatsapp,
        age: body.age ? parseInt(body.age) : undefined,
        notes: body.notes || undefined,
      };
      const client = await storage.createClient(data);
      res.status(201).json(client);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Invalid client data" });
    }
  });

  // Update client
  app.patch("/api/clients/:id", async (req, res) => {
    try {
      const body = req.body;
      const updates: any = {};
      if (body.name !== undefined) updates.name = body.name;
      if (body.whatsapp !== undefined) updates.whatsapp = body.whatsapp;
      if (body.age !== undefined) updates.age = body.age ? parseInt(body.age) : undefined;
      if (body.notes !== undefined) updates.notes = body.notes || undefined;
      
      const client = await storage.updateClient(req.params.id, updates);
      if (!client) {
        return res.status(404).json({ error: "Client not found" });
      }
      res.json(client);
    } catch (error) {
      res.status(500).json({ error: "Failed to update client" });
    }
  });

  // Delete client
  app.delete("/api/clients/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteClient(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Client not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete client" });
    }
  });

  // ==================== ROUTINES ====================

  // Get all routines
  app.get("/api/routines", async (req, res) => {
    try {
      const routines = await storage.getRoutines();
      res.json(routines);
    } catch (error) {
      res.status(500).json({ error: "Failed to get routines" });
    }
  });

  // Get routines by client
  app.get("/api/clients/:clientId/routines", async (req, res) => {
    try {
      const routines = await storage.getRoutinesByClient(req.params.clientId);
      res.json(routines);
    } catch (error) {
      res.status(500).json({ error: "Failed to get routines" });
    }
  });

  // Create routine for client
  app.post("/api/clients/:clientId/routines", async (req, res) => {
    try {
      const data = {
        name: req.body.name,
        clientId: req.params.clientId,
      };
      const routine = await storage.createRoutine(data);
      res.status(201).json(routine);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Invalid routine data" });
    }
  });

  // Delete routine
  app.delete("/api/routines/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteRoutine(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Routine not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete routine" });
    }
  });

  // ==================== EXERCISES ====================

  // Get exercises by routine
  app.get("/api/routines/:routineId/exercises", async (req, res) => {
    try {
      const exercises = await storage.getExercisesByRoutine(req.params.routineId);
      res.json(exercises);
    } catch (error) {
      res.status(500).json({ error: "Failed to get exercises" });
    }
  });

  // Get all exercises for a client (grouped by routine)
  app.get("/api/clients/:clientId/all-exercises", async (req, res) => {
    try {
      const exercises = await storage.getExercisesByClient(req.params.clientId);
      res.json(exercises);
    } catch (error) {
      res.status(500).json({ error: "Failed to get exercises" });
    }
  });

  // Replace all exercises for a routine
  app.put("/api/routines/:routineId/exercises", async (req, res) => {
    try {
      const exercises = req.body;
      const updated = await storage.replaceExercises(req.params.routineId, exercises);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to update exercises" });
    }
  });

  // ==================== DAY ASSIGNMENTS ====================

  // Get day assignments by client
  app.get("/api/clients/:clientId/day-assignments", async (req, res) => {
    try {
      const assignments = await storage.getDayAssignmentsByClient(req.params.clientId);
      res.json(assignments);
    } catch (error) {
      res.status(500).json({ error: "Failed to get day assignments" });
    }
  });

  // Set day assignment
  app.post("/api/clients/:clientId/day-assignments", async (req, res) => {
    try {
      const { day, routineId } = req.body;
      const assignment = await storage.setDayAssignment(req.params.clientId, day, routineId);
      res.json(assignment);
    } catch (error) {
      res.status(500).json({ error: "Failed to set day assignment" });
    }
  });

  // ==================== WEEK CONTROL ====================

  // Get all week controls
  app.get("/api/week-controls", async (req, res) => {
    try {
      const controls = await storage.getWeekControls();
      res.json(controls);
    } catch (error) {
      res.status(500).json({ error: "Failed to get week controls" });
    }
  });

  // Get week control by client
  app.get("/api/clients/:clientId/week-control", async (req, res) => {
    try {
      const control = await storage.getWeekControlByClient(req.params.clientId);
      res.json(control ?? null);
    } catch (error) {
      res.status(500).json({ error: "Failed to get week control" });
    }
  });

  // Start week control
  app.post("/api/clients/:clientId/week-control/start", async (req, res) => {
    try {
      const control = await storage.startWeekControl(req.params.clientId);
      res.status(201).json(control);
    } catch (error) {
      res.status(500).json({ error: "Failed to start week control" });
    }
  });

  // Stop week control
  app.post("/api/clients/:clientId/week-control/stop", async (req, res) => {
    try {
      const control = await storage.stopWeekControl(req.params.clientId);
      if (!control) {
        return res.status(404).json({ error: "No active week control found" });
      }
      res.json(control);
    } catch (error) {
      res.status(500).json({ error: "Failed to stop week control" });
    }
  });

  // Advance week (next week)
  app.post("/api/clients/:clientId/week-control/advance", async (req, res) => {
    try {
      const control = await storage.getWeekControlByClient(req.params.clientId);
      if (!control) {
        return res.status(404).json({ error: "No active week control found" });
      }
      const newWeek = Math.min(control.currentWeek + 1, 8);
      const updated = await storage.updateWeekControl(control.id, { currentWeek: newWeek });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to advance week" });
    }
  });

  // Go back week (previous week)
  app.post("/api/clients/:clientId/week-control/back", async (req, res) => {
    try {
      const control = await storage.getWeekControlByClient(req.params.clientId);
      if (!control) {
        return res.status(404).json({ error: "No active week control found" });
      }
      const newWeek = Math.max(control.currentWeek - 1, 1);
      const updated = await storage.updateWeekControl(control.id, { currentWeek: newWeek });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to go back week" });
    }
  });

  // Set specific week
  app.post("/api/clients/:clientId/week-control/set-week", async (req, res) => {
    try {
      const { week } = req.body;
      const control = await storage.getWeekControlByClient(req.params.clientId);
      if (!control) {
        return res.status(404).json({ error: "No active week control found" });
      }
      const newWeek = Math.min(Math.max(week, 1), 8);
      const updated = await storage.updateWeekControl(control.id, { currentWeek: newWeek });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to set week" });
    }
  });

  // ==================== ATTENDANCES ====================

  // Get all attendances
  app.get("/api/attendances", async (req, res) => {
    try {
      const attendances = await storage.getAttendances();
      res.json(attendances);
    } catch (error) {
      res.status(500).json({ error: "Failed to get attendances" });
    }
  });

  // Get attendances by client
  app.get("/api/clients/:clientId/attendances", async (req, res) => {
    try {
      const attendances = await storage.getAttendancesByClient(req.params.clientId);
      res.json(attendances);
    } catch (error) {
      res.status(500).json({ error: "Failed to get attendances" });
    }
  });

  // Toggle attendance
  app.post("/api/clients/:clientId/attendances", async (req, res) => {
    try {
      const { date, routineId } = req.body;
      const attendance = await storage.toggleAttendance(req.params.clientId, date, routineId);
      res.json(attendance);
    } catch (error) {
      res.status(500).json({ error: "Failed to toggle attendance" });
    }
  });

  return httpServer;
}
