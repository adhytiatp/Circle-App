import path from "path";
import { mkdir, writeFile } from "fs/promises";
import type { FileStorage, SaveFileInput, SaveFileResult } from "../../application/ports/FileStorage";

const sanitizeName = (filename: string) => filename.replace(/[^a-zA-Z0-9._-]/g, "_");

export class LocalFileStorage implements FileStorage {
  constructor(
    private readonly baseUploadDir: string,
    private readonly basePublicUrl: string,
  ) {}

  async save(input: SaveFileInput): Promise<SaveFileResult> {
    const extension = path.extname(input.originalName || "").toLowerCase();
    const safeExtension = extension || ".bin";
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}-${sanitizeName(
      path.basename(input.originalName, extension),
    )}${safeExtension}`;

    const absoluteDir = path.join(this.baseUploadDir, input.folder);
    const absoluteFilePath = path.join(absoluteDir, filename);
    const key = path.posix.join(input.folder, filename);

    await mkdir(absoluteDir, { recursive: true });
    await writeFile(absoluteFilePath, input.buffer);
    const normalizedBase = this.basePublicUrl.endsWith("/")
      ? this.basePublicUrl.slice(0, -1)
      : this.basePublicUrl;

    return {
      key,
      url: `${normalizedBase}/uploads/${key}`,
    };
  }
}
