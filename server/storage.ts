import { repairItems, type RepairItem, type InsertRepairItem } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getRepairItem(id: number): Promise<RepairItem | undefined>;
  getRepairItemByRma(rmaNumber: string): Promise<RepairItem | undefined>;
  getAllRepairItems(): Promise<RepairItem[]>;
  getRepairItemsByType(productType: string): Promise<RepairItem[]>;
  createRepairItem(item: InsertRepairItem): Promise<RepairItem>;
  updateRepairItem(id: number, updates: Partial<RepairItem>): Promise<RepairItem | undefined>;
  deleteRepairItem(id: number): Promise<boolean>;
  searchRepairItems(query: string): Promise<RepairItem[]>;
  getDailyStats(): Promise<{
    intake: number;
    completed: number;
    inProgress: number;
    disinfected: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getRepairItem(id: number): Promise<RepairItem | undefined> {
    const [item] = await db.select().from(repairItems).where(eq(repairItems.id, id));
    return item || undefined;
  }

  async getRepairItemByRma(rmaNumber: string): Promise<RepairItem | undefined> {
    const [item] = await db.select().from(repairItems).where(eq(repairItems.rmaNumber, rmaNumber));
    return item || undefined;
  }

  async getAllRepairItems(): Promise<RepairItem[]> {
    return await db.select().from(repairItems);
  }

  async getRepairItemsByType(productType: string): Promise<RepairItem[]> {
    return await db.select().from(repairItems).where(eq(repairItems.productType, productType));
  }

  async createRepairItem(insertItem: InsertRepairItem): Promise<RepairItem> {
    const [item] = await db
      .insert(repairItems)
      .values({
        ...insertItem,
        status: insertItem.status || "received",
        priority: insertItem.priority || "normal",
        notes: insertItem.notes || null,
        assignedTechnician: insertItem.assignedTechnician || (insertItem.productType === "power" ? "Techniker 1 (Power)" : "Techniker 3 (Manual/Empulse)"),
        dueDate: insertItem.dueDate || null,
      })
      .returning();
    return item;
  }

  async updateRepairItem(id: number, updates: Partial<RepairItem>): Promise<RepairItem | undefined> {
    // Set completedDate when status becomes completed/disinfected/shipped
    if (['completed', 'disinfected', 'shipped'].includes(updates.status || '')) {
      const currentItem = await this.getRepairItem(id);
      if (currentItem && !currentItem.completedDate) {
        updates.completedDate = new Date();
      }
    }

    const [item] = await db
      .update(repairItems)
      .set(updates)
      .where(eq(repairItems.id, id))
      .returning();
    return item || undefined;
  }

  async deleteRepairItem(id: number): Promise<boolean> {
    const result = await db.delete(repairItems).where(eq(repairItems.id, id));
    return result.rowCount > 0;
  }

  async searchRepairItems(query: string): Promise<RepairItem[]> {
    const allItems = await this.getAllRepairItems();
    const lowerQuery = query.toLowerCase();
    return allItems.filter(
      (item) =>
        item.rmaNumber.toLowerCase().includes(lowerQuery) ||
        item.productModel.toLowerCase().includes(lowerQuery) ||
        item.customerName.toLowerCase().includes(lowerQuery) ||
        item.issue.toLowerCase().includes(lowerQuery)
    );
  }

  async getDailyStats(): Promise<{
    intake: number;
    completed: number;
    inProgress: number;
    disinfected: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const items = await this.getAllRepairItems();

    return {
      intake: items.filter(item => 
        new Date(item.receivedDate) >= today && new Date(item.receivedDate) < tomorrow
      ).length,
      completed: items.filter(item => 
        item.completedDate && new Date(item.completedDate) >= today && new Date(item.completedDate) < tomorrow
      ).length,
      inProgress: items.filter(item => 
        item.status === 'in_progress' || item.status === 'waiting_parts'
      ).length,
      disinfected: items.filter(item => 
        item.status === 'disinfected'
      ).length,
    };
  }
}

export const storage = new DatabaseStorage();
