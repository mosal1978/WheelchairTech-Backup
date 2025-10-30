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
    return (result.rowCount ?? 0) > 0;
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

export class MemStorage implements IStorage {
  private items: Map<number, RepairItem> = new Map();
  private nextId = 1;

  constructor() {
    const demoItems: RepairItem[] = [
      {
        id: this.nextId++,
        rmaNumber: "RMA-2025-001",
        orderType: "x",
        productType: "power",
        productModel: "Quickie Q500",
        customerName: "Max Mustermann",
        customerPhone: "0123-456789",
        customerEmail: "max@example.com",
        issue: "Motor defekt, keine Funktion",
        status: "in_progress",
        priority: "high",
        assignedTechnician: "Techniker 1 (Power)",
        estimatedHours: 4,
        actualHours: null,
        notes: null,
        dueDate: null,
        azReonNumber: null,
        receivedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        completedDate: null,
      },
      {
        id: this.nextId++,
        rmaNumber: "RMA-2025-002",
        orderType: "x",
        productType: "manual",
        productModel: "Küschall K-Series",
        customerName: "Anna Schmidt",
        customerPhone: "0234-567890",
        customerEmail: "anna@example.com",
        issue: "Reifen beschädigt, Achse verbogen",
        status: "received",
        priority: "normal",
        assignedTechnician: "Techniker 3 (Manual/Empulse)",
        estimatedHours: 2,
        actualHours: null,
        notes: null,
        dueDate: null,
        azReonNumber: null,
        receivedDate: new Date(),
        completedDate: null,
      },
      {
        id: this.nextId++,
        rmaNumber: "RMA-2025-003",
        orderType: "x",
        productType: "power",
        productModel: "Permobil M5",
        customerName: "Thomas Weber",
        customerPhone: "0345-678901",
        customerEmail: "thomas@example.com",
        issue: "Joystick reagiert nicht",
        status: "waiting_parts",
        priority: "high",
        assignedTechnician: "Techniker 2 (Power)",
        estimatedHours: 3,
        actualHours: null,
        notes: null,
        dueDate: null,
        azReonNumber: null,
        receivedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        completedDate: null,
      },
      {
        id: this.nextId++,
        rmaNumber: "RMA-2025-004",
        orderType: "x",
        productType: "empulse",
        productModel: "Empulse R20",
        customerName: "Lisa Müller",
        customerPhone: "0456-789012",
        customerEmail: "lisa@example.com",
        issue: "Akkuproblem, lädt nicht mehr",
        status: "disinfected",
        priority: "normal",
        assignedTechnician: "Techniker 4 (Manual/Empulse)",
        estimatedHours: 2,
        actualHours: 2,
        notes: null,
        dueDate: null,
        azReonNumber: null,
        receivedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        completedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
    ];

    demoItems.forEach((item) => {
      this.items.set(item.id, item);
    });
  }

  async getRepairItem(id: number): Promise<RepairItem | undefined> {
    return this.items.get(id);
  }

  async getRepairItemByRma(rmaNumber: string): Promise<RepairItem | undefined> {
    return Array.from(this.items.values()).find(item => item.rmaNumber === rmaNumber);
  }

  async getAllRepairItems(): Promise<RepairItem[]> {
    return Array.from(this.items.values());
  }

  async getRepairItemsByType(productType: string): Promise<RepairItem[]> {
    return Array.from(this.items.values()).filter(item => item.productType === productType);
  }

  async createRepairItem(insertItem: InsertRepairItem): Promise<RepairItem> {
    const id = this.nextId++;
    const item: RepairItem = {
      id,
      rmaNumber: insertItem.rmaNumber,
      orderType: insertItem.orderType || "x",
      productType: insertItem.productType,
      productModel: insertItem.productModel,
      customerName: insertItem.customerName,
      customerPhone: insertItem.customerPhone || null,
      customerEmail: insertItem.customerEmail || null,
      issue: insertItem.issue,
      status: insertItem.status || "received",
      priority: insertItem.priority || "normal",
      notes: insertItem.notes || null,
      dueDate: insertItem.dueDate || null,
      completedDate: null,
      assignedTechnician: insertItem.assignedTechnician || (insertItem.productType === "power" ? "Techniker 1 (Power)" : "Techniker 3 (Manual/Empulse)"),
      estimatedHours: insertItem.estimatedHours || 2,
      actualHours: null,
      azReonNumber: insertItem.azReonNumber || null,
      receivedDate: new Date(),
    };
    this.items.set(id, item);
    return item;
  }

  async updateRepairItem(id: number, updates: Partial<RepairItem>): Promise<RepairItem | undefined> {
    const item = this.items.get(id);
    if (!item) return undefined;

    if (['completed', 'disinfected', 'shipped'].includes(updates.status || '')) {
      if (!item.completedDate) {
        updates.completedDate = new Date();
      }
    }

    const updatedItem = { ...item, ...updates };
    this.items.set(id, updatedItem);
    return updatedItem;
  }

  async deleteRepairItem(id: number): Promise<boolean> {
    return this.items.delete(id);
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

export const storage = new MemStorage();
