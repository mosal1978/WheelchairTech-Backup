import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertRepairItemSchema } from "@shared/schema";
import { redactRepairItem, getRedactionOptions } from "@shared/redaction";
import { setupIntrexxRoutes } from "./intrexx-integration";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all repair items with automatic redaction
  app.get("/api/repair-items", async (req, res) => {
    try {
      const items = await storage.getAllRepairItems();
      
      // Get user role from headers or session (default to 'technician' for now)
      const userRole = req.headers['x-user-role'] as string || 'technician';
      const redactionOptions = getRedactionOptions(userRole);
      
      // Apply redaction based on user permissions
      const redactedItems = items.map(item => redactRepairItem(item, redactionOptions));
      
      res.json(redactedItems);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch repair items" });
    }
  });

  // Get repair items by product type
  app.get("/api/repair-items/type/:type", async (req, res) => {
    try {
      const { type } = req.params;
      const items = await storage.getRepairItemsByType(type);
      res.json(items);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch repair items by type" });
    }
  });

  // Search repair items
  app.get("/api/repair-items/search", async (req, res) => {
    try {
      const { q } = req.query;
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ message: "Search query required" });
      }
      const items = await storage.searchRepairItems(q);
      res.json(items);
    } catch (error) {
      res.status(500).json({ message: "Failed to search repair items" });
    }
  });

  // Get daily statistics
  app.get("/api/stats/daily", async (req, res) => {
    try {
      const stats = await storage.getDailyStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch daily stats" });
    }
  });

  // Create new repair item
  app.post("/api/repair-items", async (req, res) => {
    try {
      const validatedData = insertRepairItemSchema.parse(req.body);
      const item = await storage.createRepairItem(validatedData);
      res.status(201).json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create repair item" });
      }
    }
  });

  // Update repair item
  app.patch("/api/repair-items/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid ID" });
      }

      const item = await storage.updateRepairItem(id, req.body);
      if (!item) {
        return res.status(404).json({ message: "Repair item not found" });
      }
      
      res.json(item);
    } catch (error) {
      res.status(500).json({ message: "Failed to update repair item" });
    }
  });

  // Delete repair item
  app.delete("/api/repair-items/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid ID" });
      }

      const success = await storage.deleteRepairItem(id);
      if (!success) {
        return res.status(404).json({ message: "Repair item not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete repair item" });
    }
  });

  // Setup Intrexx integration routes
  setupIntrexxRoutes(app);

  const httpServer = createServer(app);
  return httpServer;
}
