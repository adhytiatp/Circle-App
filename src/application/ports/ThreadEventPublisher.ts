type ThreadCreatedPayload = {
  id: number;
  content: string | null;
  image: string | null;
  created_at: Date;
  created_by: number;
};

type ThreadUpdatedPayload = {
  id: number;
  content: string | null;
  image: string | null;
  created_at: Date;
  created_by: number;
};

type ThreadDeletedPayload = {
  threadId: number;
};

type ThreadLikeChangedPayload = {
  threadId: number;
  userId: number;
};

type ThreadCommentCreatedPayload = {
  threadId: number;
  commentId: number;
  parentReplyId: number | null;
};

type ThreadCommentUpdatedPayload = {
  threadId: number;
  commentId: number;
};

type ThreadCommentDeletedPayload = {
  threadId: number;
  commentId: number;
};

export interface ThreadEventPublisher {
  publishThreadCreated(payload: ThreadCreatedPayload): void;
  publishThreadUpdated(payload: ThreadUpdatedPayload): void;
  publishThreadDeleted(payload: ThreadDeletedPayload): void;
  publishThreadLiked(payload: ThreadLikeChangedPayload): void;
  publishThreadUnliked(payload: ThreadLikeChangedPayload): void;
  publishThreadCommentCreated(payload: ThreadCommentCreatedPayload): void;
  publishThreadCommentUpdated(payload: ThreadCommentUpdatedPayload): void;
  publishThreadCommentDeleted(payload: ThreadCommentDeletedPayload): void;
}
