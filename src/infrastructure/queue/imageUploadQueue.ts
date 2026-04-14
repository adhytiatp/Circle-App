import type { ImageUploadedJob } from "../../application/ports/ImageUploadQueue";
import { InMemoryImageUploadQueue } from "./InMemoryImageUploadQueue";

const processImageUploadedJob = async (job: ImageUploadedJob) => {
  // Placeholder for async post-upload processing, e.g. thumbnailing or moderation.
  await Promise.resolve();
  console.log(
    `[image-queue] processed thread=${job.threadId} user=${job.userId} mime=${job.mimeType} size=${job.size} url=${job.imageUrl}`,
  );
};

export const imageUploadQueue = new InMemoryImageUploadQueue(processImageUploadedJob);
