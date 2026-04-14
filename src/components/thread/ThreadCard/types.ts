import type { Thread, ThreadComment } from "../../../domain/thread/entities";

export type ThreadCardProps = {
  thread: Thread;
  comments: ThreadComment[];
  isLoadingComments: boolean;
  isSubmittingComment: boolean;
  isOwnThread: boolean;
  isLiked: boolean;
  likeCount: number;
  replyCount: number;
  relativeTime: string;
  onLoadComments: (threadId: number) => Promise<void>;
  onCreateCommentOrReply: (input: {
    threadId: number;
    content: string;
    imageFile?: File | null;
    imageUrl?: string | null;
    parentReplyId?: number;
  }) => Promise<boolean>;
  onOpenThread: (threadId: number) => void;
  onToggleLike: (threadId: number) => Promise<void>;
  onEdit: (threadId: number) => void;
  onDelete: (threadId: number) => void;
};
