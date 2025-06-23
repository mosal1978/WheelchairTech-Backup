import { pgTable, text, serial, integer, timestamp, varchar, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const repairItems = pgTable("repair_items", {
  id: serial("id").primaryKey(),
  rmaNumber: varchar("rma_number", { length: 50 }).notNull().unique(),
  orderType: varchar("order_type", { length: 10 }).notNull().default("x"), // 'x' = Garantie, 'xq' = KV-Freigabe, 'xy' = Kunde freigegeben, 'w' = Kulanz
  productType: varchar("product_type", { length: 20 }).notNull(), // 'manual', 'power', 'empulse'
  productModel: varchar("product_model", { length: 100 }).notNull(),
  customerName: varchar("customer_name", { length: 100 }).notNull(),
  customerPhone: varchar("customer_phone", { length: 50 }),
  customerEmail: varchar("customer_email", { length: 100 }),
  issue: text("issue").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("received"), // 'received', 'in_progress', 'waiting_parts', 'disinfected', 'completed', 'shipped'
  priority: varchar("priority", { length: 10 }).notNull().default("normal"), // 'low', 'normal', 'high', 'urgent'
  dueDate: timestamp("due_date"),
  receivedDate: timestamp("received_date").notNull().defaultNow(),
  completedDate: timestamp("completed_date"),
  notes: text("notes"),
  assignedTechnician: varchar("assigned_technician", { length: 100}), // "Techniker 1", "Techniker 2", "Techniker 3", "Techniker 4"
  estimatedHours: integer("estimated_hours").default(2), // Geschätzte Arbeitszeit in Stunden (ganzzahlig für Vereinfachung)
  actualHours: integer("actual_hours"), // Tatsächliche Arbeitszeit in Stunden
  azReonNumber: varchar("az_reon_number", { length: 50}), // AZ Reon Nummer für den Fall
});

export const insertRepairItemSchema = createInsertSchema(repairItems).pick({
  rmaNumber: true,
  orderType: true,
  productType: true,
  productModel: true,
  customerName: true,
  customerPhone: true,
  customerEmail: true,
  issue: true,
  status: true,
  priority: true,
  dueDate: true,
  notes: true,
  assignedTechnician: true,
  estimatedHours: true,
  azReonNumber: true,
});

export type InsertRepairItem = z.infer<typeof insertRepairItemSchema>;
export type RepairItem = typeof repairItems.$inferSelect;

export const statusColors = {
  received: "bg-blue-500",
  in_progress: "bg-status-progress", 
  waiting_parts: "bg-orange-500",
  disinfected: "bg-status-disinfected",
  completed: "bg-green-600",
  shipped: "bg-gray-700",
} as const;

export const statusLabels = {
  received: "Eingegangen",
  in_progress: "In Bearbeitung", 
  waiting_parts: "Warten auf Teile",
  disinfected: "Desinfiziert",
  completed: "Abgeschlossen",
  shipped: "Versendet",
} as const;

export const orderTypeLabels = {
  x: "Garantie",
  xq: "KV-Freigabe",
  xy: "Kunde freigegeben",
  w: "Kulanz",
  d: "Produktion",
  bq: "FMG",
} as const;

export const orderTypeColors = {
  x: "bg-blue-500", // Garantie
  xq: "bg-orange-500", // KV-Freigabe
  xy: "bg-green-500", // Kunde freigegeben
  w: "bg-purple-500", // Kulanz
  d: "bg-gray-500", // Produktion
  bq: "bg-red-500", // FMG
} as const;

export const productTypeLabels = {
  manual: "Manuelle Rollstühle",
  power: "Elektro-Rollstühle", 
  empulse: "Empulse Produkte",
} as const;
