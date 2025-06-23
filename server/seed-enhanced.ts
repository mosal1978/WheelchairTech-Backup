import { db } from "./db";
import { repairItems } from "@shared/schema";

async function seedEnhancedDatabase() {
  console.log("🌱 Seeding database with enhanced sample data...");

  const enhancedSampleItems = [
    {
      rmaNumber: "X203456",
      orderType: "x", // Garantie
      productType: "manual",
      productModel: "Nitrum Hybrid",
      customerName: "Max Mustermann",
      issue: "Bremse defekt, Reifen ersetzen",
      status: "in_progress",
      priority: "high",
      dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      receivedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      completedDate: null,
      notes: "Kunde wartet dringend",
      assignedTechnician: "Max Techniker",
      estimatedHours: 2,
      actualHours: null,
      azReonNumber: "AZ-2023-001"
    },
    {
      rmaNumber: "XQ203234",
      orderType: "xq", // KV-Freigabe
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
      estimatedHours: 1,
      actualHours: null,
      azReonNumber: "AZ-2023-002"
    },
    {
      rmaNumber: "W203890",
      orderType: "w", // Kulanz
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
      estimatedHours: 3,
      actualHours: null,
      azReonNumber: "AZ-2023-003"
    },
    {
      rmaNumber: "XY203567",
      orderType: "xy", // Kunde freigegeben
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
      estimatedHours: 2,
      actualHours: 2,
      azReonNumber: "AZ-2023-004"
    },
    {
      rmaNumber: "X204123",
      orderType: "x", // Garantie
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
      estimatedHours: 6,
      actualHours: null,
      azReonNumber: "AZ-2023-005"
    },
    {
      rmaNumber: "XQ204567",
      orderType: "xq", // KV-Freigabe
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
      estimatedHours: 4,
      actualHours: null,
      azReonNumber: "AZ-2023-006"
    },
    {
      rmaNumber: "W204890",
      orderType: "w", // Kulanz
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
      estimatedHours: 8,
      actualHours: 7,
      azReonNumber: "AZ-2023-007"
    },
    {
      rmaNumber: "X205234",
      orderType: "x", // Garantie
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
      estimatedHours: 3,
      actualHours: null,
      azReonNumber: "AZ-2023-008"
    },
    {
      rmaNumber: "XQ205678",
      orderType: "xq", // KV-Freigabe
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
      estimatedHours: 2,
      actualHours: null,
      azReonNumber: "AZ-2023-009"
    },
    {
      rmaNumber: "W205890",
      orderType: "w", // Kulanz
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
      estimatedHours: 1,
      actualHours: 1,
      azReonNumber: "AZ-2023-010"
    },
    // Zusätzliche Einträge für bessere Visualisierung
    {
      rmaNumber: "X206123",
      orderType: "x",
      productType: "manual",
      productModel: "Helium",
      customerName: "Sabine Mayer",
      issue: "Reifen wechseln, Griffe erneuern",
      status: "received",
      priority: "low",
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      receivedDate: new Date(),
      completedDate: null,
      notes: "Standardwartung",
      assignedTechnician: "Max Techniker",
      estimatedHours: 1,
      actualHours: null,
      azReonNumber: "AZ-2023-011"
    },
    {
      rmaNumber: "XQ206456",
      orderType: "xq",
      productType: "manual",
      productModel: "Youngster 3",
      customerName: "Tim Schulz",
      issue: "Höhenverstellung defekt",
      status: "waiting_parts",
      priority: "urgent",
      dueDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      receivedDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      completedDate: null,
      notes: "Teile bestellt - Eilauftrag",
      assignedTechnician: "Max Techniker",
      estimatedHours: 4,
      actualHours: null,
      azReonNumber: "AZ-2023-012"
    }
  ];

  try {
    // Clear existing data first
    await db.delete(repairItems);
    console.log("🗑️ Cleared existing repair items");

    // Insert enhanced sample data
    await db.insert(repairItems).values(enhancedSampleItems);
    console.log(`✅ Successfully seeded ${enhancedSampleItems.length} enhanced repair items`);
    
    console.log("🎉 Enhanced database seeding completed successfully!");
  } catch (error) {
    console.error("❌ Error seeding enhanced database:", error);
    throw error;
  }
}

// Run seeding if this file is executed directly
seedEnhancedDatabase()
  .then(() => {
    console.log("Enhanced seeding completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Enhanced seeding failed:", error);
    process.exit(1);
  });

export { seedEnhancedDatabase };