import { Sequelize } from "sequelize";

export const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "./database.sqlite",
  logging: false,
});

export async function initDB(force = false) {
  try {
    await sequelize.authenticate();
    console.log("Database connection established successfully.");
    
    // Import models to ensure they are registered
    await import("./models/User.ts");
    await import("./models/FinancialRecord.ts");

    // Sync models
    await sequelize.sync({ force });
    console.log(`Database models synchronized (force: ${force}).`);
  } catch (error) {
    console.error("Unable to connect to the database:", error);
    throw error;
  }
}
