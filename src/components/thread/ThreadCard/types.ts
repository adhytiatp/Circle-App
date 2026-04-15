import type { Thread } from "../../../domain/thread/entities";

export type ThreadCardProps = {
  thread: Thread;
  isOwnThread: boolean;
  currentUserPhotoProfile?: string | null;
  isLiked: boolean;
  likeCount: number;
  replyCount: number;
  relativeTime: string;
  onOpenThread: (threadId: number) => void;
  onToggleLike: (threadId: number) => Promise<void>;
  onEdit: (threadId: number) => void;
  onDelete: (threadId: number) => void;
};
