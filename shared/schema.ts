import { pgTable, text, serial, integer, timestamp, varchar, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const repairItems = pgTable("repair_items", {
  id: serial("id").primaryKey(),
  rmaNumber: varchar("rma_number", { length: 50 }).notNull().unique(),
  productType: varchar("product_type", { length: 20 }).notNull(), // 'manual', 'power', 'empulse'
  productModel: varchar("product_model", { length: 100 }).notNull(),
  customerName: varchar("customer_name", { length: 100 }).notNull(),
  issue: text("issue").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("received"), // 'received', 'in_progress', 'waiting_parts', 'disinfected', 'completed', 'shipped'
  priority: varchar("priority", { length: 10 }).notNull().default("normal"), // 'low', 'normal', 'high', 'urgent'
  dueDate: timestamp("due_date"),
  receivedDate: timestamp("received_date").notNull().defaultNow(),
  completedDate: timestamp("completed_date"),
  notes: text("notes"),
  assignedTechnician: varchar("assigned_technician", { length: 100}),
});

export const insertRepairItemSchema = createInsertSchema(repairItems).pick({
  rmaNumber: true,
  productType: true,
  productModel: true,
  customerName: true,
  issue: true,
  status: true,
  priority: true,
  dueDate: true,
  notes: true,
  assignedTechnician: true,
});

export type InsertRepairItem = z.infer<typeof insertRepairItemSchema>;
export type RepairItem = typeof repairItems.$inferSelect;

export const statusColors = {
  received: "bg-gray-500",
  in_progress: "bg-status-progress", 
  waiting_parts: "bg-gray-500",
  disinfected: "bg-status-disinfected",
  completed: "bg-status-disinfected",
  shipped: "bg-status-disinfected",
} as const;

export const statusLabels = {
  received: "Eingegangen",
  in_progress: "In Bearbeitung", 
  waiting_parts: "Warten auf Teile",
  disinfected: "Desinfiziert",
  completed: "Abgeschlossen",
  shipped: "Versendet",
} as const;

export const productTypeLabels = {
  manual: "Manuelle Rollstühle",
  power: "Elektro-Rollstühle", 
  empulse: "Empulse Produkte",
} as const;
