import { db } from "./db";
import { repairItems } from "@shared/schema";

async function seedDatabase() {
  console.log("🌱 Seeding database with sample data...");

  const sampleItems = [
    {
      rmaNumber: "RMA-2023-1205",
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

  try {
    // Clear existing data first
    await db.delete(repairItems);
    console.log("🗑️ Cleared existing repair items");

    // Insert sample data
    await db.insert(repairItems).values(sampleItems);
    console.log(`✅ Successfully seeded ${sampleItems.length} repair items`);
    
    console.log("🎉 Database seeding completed successfully!");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

// Run seeding if this file is executed directly
seedDatabase()
  .then(() => {
    console.log("Seeding completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  });

export { seedDatabase };