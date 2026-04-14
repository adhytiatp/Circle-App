import path from "path";
import { env } from "../../config/env";
import { LocalFileStorage } from "./LocalFileStorage";

const uploadRoot = path.resolve(process.cwd(), "public", "uploads");
const publicBaseUrl = env.PUBLIC_BASE_URL || `http://localhost:${env.PORT}`;
const driver = env.STORAGE_DRIVER.toLowerCase();

if (driver !== "local" && driver !== "object") {
  console.warn(`[storage] Unknown STORAGE_DRIVER="${env.STORAGE_DRIVER}", fallback to local.`);
}

if (driver === "object") {
  console.warn("[storage] STORAGE_DRIVER=object is mapped to local storage in current setup.");
}

export const fileStorage = new LocalFileStorage(uploadRoot, publicBaseUrl);
