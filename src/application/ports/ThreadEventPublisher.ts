type ThreadCreatedPayload = {
  id: number;
  content: string | null;
  image: string | null;
  created_at: Date;
  created_by: number;
};

export interface ThreadEventPublisher {
  publishThreadCreated(payload: ThreadCreatedPayload): void;
}
