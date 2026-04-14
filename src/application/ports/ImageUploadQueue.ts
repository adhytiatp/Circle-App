export type ImageUploadedJob = {
  threadId: number;
  userId: number;
  imageUrl: string;
  mimeType: string;
  size: number;
};

export interface ImageUploadQueue {
  enqueue(job: ImageUploadedJob): void;
}
