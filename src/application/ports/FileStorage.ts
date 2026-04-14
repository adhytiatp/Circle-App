export type SaveFileInput = {
  buffer: Buffer;
  mimeType: string;
  originalName: string;
  folder: string;
};

export type SaveFileResult = {
  key: string;
  url: string;
};

export interface FileStorage {
  save(input: SaveFileInput): Promise<SaveFileResult>;
}
