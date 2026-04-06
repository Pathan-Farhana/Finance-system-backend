import { User, UserRole } from "./models/User.ts";
import { FinancialRecord, RecordType } from "./models/FinancialRecord.ts";
import { initDB } from "./db.ts";

async function seed() {
  await initDB(true);

  console.log("Seeding data...");

  // Create Users
  const admin = await User.create({ name: "Admin User", email: "admin@example.com", role: UserRole.ADMIN });
  const analyst = await User.create({ name: "Analyst User", email: "analyst@example.com", role: UserRole.ANALYST });
  const viewer = await User.create({ name: "Viewer User", email: "viewer@example.com", role: UserRole.VIEWER });

  console.log("Users created.");

  // Create Records
  const records = [
    { amount: 5000, type: RecordType.INCOME, category: "Salary", date: "2026-03-01", notes: "Monthly salary", userId: admin.id },
    { amount: 1200, type: RecordType.EXPENSE, category: "Rent", date: "2026-03-05", notes: "Apartment rent", userId: admin.id },
    { amount: 150, type: RecordType.EXPENSE, category: "Utilities", date: "2026-03-07", notes: "Electricity and water", userId: admin.id },
    { amount: 300, type: RecordType.EXPENSE, category: "Groceries", date: "2026-03-10", notes: "Weekly groceries", userId: admin.id },
    { amount: 2000, type: RecordType.INCOME, category: "Freelance", date: "2026-03-15", notes: "Web design project", userId: admin.id },
    { amount: 50, type: RecordType.EXPENSE, category: "Transport", date: "2026-03-18", notes: "Bus pass", userId: admin.id },
    
    { amount: 4500, type: RecordType.INCOME, category: "Salary", date: "2026-03-01", notes: "Monthly salary", userId: analyst.id },
    { amount: 1000, type: RecordType.EXPENSE, category: "Rent", date: "2026-03-05", notes: "Studio rent", userId: analyst.id },
    { amount: 400, type: RecordType.EXPENSE, category: "Dining", date: "2026-03-12", notes: "Dinner with friends", userId: analyst.id },
  ];

  for (const record of records) {
    await FinancialRecord.create(record);
  }

  console.log("Records created.");
  console.log("Seeding complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
