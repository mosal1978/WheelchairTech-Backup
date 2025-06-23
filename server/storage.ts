import { repairItems, type RepairItem, type InsertRepairItem } from "@shared/schema";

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

export class MemStorage implements IStorage {
  private repairItems: Map<number, RepairItem>;
  private currentId: number;

  constructor() {
    this.repairItems = new Map();
    this.currentId = 1;
    
    // Initialize with some sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    const sampleItems: Omit<RepairItem, 'id'>[] = [
      {
        rmaNumber: "RMA-2023-1205",
        productType: "manual",
        productModel: "Nitrum Hybrid",
        customerName: "Max Mustermann",
        issue: "Bremse defekt, Reifen ersetzen",
        status: "in_progress",
        priority: "high",
        dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        receivedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        completedDate: null,
        notes: "Kunde wartet dringend",
        assignedTechnician: "Max Techniker",
      },
      {
        rmaNumber: "RMA-2023-1201",
        productType: "manual",
        productModel: "Easy 300",
        customerName: "Anna Schmidt",
        issue: "Sitzpolster austauschen",
        status: "in_progress",
        priority: "normal",
        dueDate: new Date(),
        receivedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        completedDate: null,
        notes: null,
        assignedTechnician: "Max Techniker",
      },
      {
        rmaNumber: "RMA-2023-1202",
        productType: "manual",
        productModel: "Xenon 2",
        customerName: "Peter Weber",
        issue: "Lenkung justieren, Speichen spannen",
        status: "in_progress",
        priority: "normal",
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        receivedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        completedDate: null,
        notes: null,
        assignedTechnician: "Max Techniker",
      },
      {
        rmaNumber: "RMA-2023-1198",
        productType: "manual",
        productModel: "Cirrus 5",
        customerName: "Lisa Hoffmann",
        issue: "Wartung abgeschlossen",
        status: "disinfected",
        priority: "normal",
        dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        receivedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        completedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        notes: null,
        assignedTechnician: "Max Techniker",
      },
      {
        rmaNumber: "RMA-2023-1203",
        productType: "power",
        productModel: "Q700 M Sedeo Pro",
        customerName: "Thomas Klein",
        issue: "Motor defekt, Steuerung prüfen",
        status: "in_progress",
        priority: "high",
        dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
        receivedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        completedDate: null,
        notes: "Ersatzteile bestellt",
        assignedTechnician: "Power Team",
      },
      {
        rmaNumber: "RMA-2023-1199",
        productType: "power",
        productModel: "M300 Corpus HD",
        customerName: "Maria Gonzalez",
        issue: "Joystick bestellt (ETA: 07.12.2023)",
        status: "waiting_parts",
        priority: "normal",
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        receivedDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
        completedDate: null,
        notes: "Joystick ETA 07.12.2023",
        assignedTechnician: "Power Team",
      },
      {
        rmaNumber: "RMA-2023-1195",
        productType: "power",
        productModel: "Q100 R",
        customerName: "Heinz Müller",
        issue: "Software-Update durchgeführt",
        status: "disinfected",
        priority: "normal",
        dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        receivedDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        completedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        notes: null,
        assignedTechnician: "Power Team",
      },
      {
        rmaNumber: "RMA-2023-1204",
        productType: "empulse",
        productModel: "F55 Handbike",
        customerName: "Stefan Bauer",
        issue: "Akku tauschen, Bremsen einstellen",
        status: "in_progress",
        priority: "normal",
        dueDate: new Date(),
        receivedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        completedDate: null,
        notes: null,
        assignedTechnician: "Max Techniker",
      },
      {
        rmaNumber: "RMA-2023-1200",
        productType: "empulse",
        productModel: "R20 Schiebehilfe",
        customerName: "Claudia Richter",
        issue: "Motor Diagnose läuft",
        status: "in_progress",
        priority: "normal",
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        receivedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        completedDate: null,
        notes: null,
        assignedTechnician: "Max Techniker",
      },
      {
        rmaNumber: "RMA-2023-1196",
        productType: "empulse",
        productModel: "Wheeldrive",
        customerName: "Robert Wagner",
        issue: "Firmware-Update erfolgreich",
        status: "disinfected",
        priority: "normal",
        dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        receivedDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        completedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        notes: null,
        assignedTechnician: "Max Techniker",
      },
    ];

    sampleItems.forEach(item => {
      const id = this.currentId++;
      this.repairItems.set(id, { ...item, id } as RepairItem);
    });
  }

  async getRepairItem(id: number): Promise<RepairItem | undefined> {
    return this.repairItems.get(id);
  }

  async getRepairItemByRma(rmaNumber: string): Promise<RepairItem | undefined> {
    return Array.from(this.repairItems.values()).find(
      (item) => item.rmaNumber === rmaNumber,
    );
  }

  async getAllRepairItems(): Promise<RepairItem[]> {
    return Array.from(this.repairItems.values());
  }

  async getRepairItemsByType(productType: string): Promise<RepairItem[]> {
    return Array.from(this.repairItems.values()).filter(
      (item) => item.productType === productType,
    );
  }

  async createRepairItem(insertItem: InsertRepairItem): Promise<RepairItem> {
    const id = this.currentId++;
    const item: RepairItem = {
      ...insertItem,
      id,
      receivedDate: new Date(),
      completedDate: null,
      status: insertItem.status || "received",
      priority: insertItem.priority || "normal",
      notes: insertItem.notes || null,
      assignedTechnician: insertItem.assignedTechnician || null,
      dueDate: insertItem.dueDate || null,
    };
    this.repairItems.set(id, item);
    return item;
  }

  async updateRepairItem(id: number, updates: Partial<RepairItem>): Promise<RepairItem | undefined> {
    const item = this.repairItems.get(id);
    if (!item) return undefined;

    const updatedItem = { ...item, ...updates };
    
    // Set completedDate when status becomes completed/disinfected/shipped
    if (['completed', 'disinfected', 'shipped'].includes(updates.status || '') && !item.completedDate) {
      updatedItem.completedDate = new Date();
    }
    
    this.repairItems.set(id, updatedItem);
    return updatedItem;
  }

  async deleteRepairItem(id: number): Promise<boolean> {
    return this.repairItems.delete(id);
  }

  async searchRepairItems(query: string): Promise<RepairItem[]> {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.repairItems.values()).filter(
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

    const items = Array.from(this.repairItems.values());

    return {
      intake: items.filter(item => 
        item.receivedDate >= today && item.receivedDate < tomorrow
      ).length,
      completed: items.filter(item => 
        item.completedDate && item.completedDate >= today && item.completedDate < tomorrow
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
