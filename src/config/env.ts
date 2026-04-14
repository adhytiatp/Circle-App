import dotenv from "dotenv";

dotenv.config();

export const env = {
  PORT: Number(process.env.PORT || 5000),
  JWT_SECRET: process.env.JWT_SECRET || "supersecretkey",
  PUBLIC_BASE_URL: process.env.PUBLIC_BASE_URL || "",
  STORAGE_DRIVER: process.env.STORAGE_DRIVER || "local",
};
