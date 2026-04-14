import type { ImageUploadedJob, ImageUploadQueue } from "../../application/ports/ImageUploadQueue";

type JobHandler = (job: ImageUploadedJob) => Promise<void>;

export class InMemoryImageUploadQueue implements ImageUploadQueue {
  private readonly jobs: ImageUploadedJob[] = [];
  private isProcessing = false;

  constructor(private readonly handler: JobHandler) {}

  enqueue(job: ImageUploadedJob) {
    this.jobs.push(job);
    void this.process();
  }

  private async process() {
    if (this.isProcessing) {
      return;
    }

    this.isProcessing = true;
    try {
      while (this.jobs.length > 0) {
        const job = this.jobs.shift();
        if (!job) {
          continue;
        }
        await this.handler(job);
      }
    } finally {
      this.isProcessing = false;
    }
  }
}
