import { loadEnvFile } from "node:process";
import { connectToDatabase } from "../../src/infrastructure/database/mongoose";

for (const envFile of [".env.local", ".env"]) {
  try {
    loadEnvFile(envFile);
    break;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}

export const getAdminDatabaseConnection = () =>
  connectToDatabase(process.env.MONGODB_ADMIN_URI, "admin");