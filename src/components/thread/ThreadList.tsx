import { Box, Text } from "@chakra-ui/react";
import type { Thread, ThreadComment } from "../../domain/thread/entities";
import { formatThreadRelativeTime } from "../../domain/thread/useCases";
import ThreadCard from "./ThreadCard";

type ThreadListProps = {
  threads: Thread[];
  commentsByThreadId: Record<number, ThreadComment[]>;
  loadingCommentsByThreadId: Record<number, boolean>;
  submittingCommentByThreadId: Record<number, boolean>;
  likeStateByThreadId: Record<number, { liked: boolean; count: number }>;
  isLoading: boolean;
  currentUserId?: number;
  onLoadComments: (threadId: number) => Promise<void>;
  onCreateCommentOrReply: (input: {
    threadId: number;
    content: string;
    imageFile?: File | null;
    imageUrl?: string | null;
    parentReplyId?: number;
  }) => Promise<boolean>;
  onToggleLike: (threadId: number) => Promise<void>;
  onOpenThread: (threadId: number) => void;
  onEditThread: (threadId: number) => void;
  onDeleteThread: (threadId: number) => void;
};

const ThreadList = ({
  threads,
  commentsByThreadId,
  loadingCommentsByThreadId,
  submittingCommentByThreadId,
  likeStateByThreadId,
  isLoading,
  currentUserId,
  onLoadComments,
  onCreateCommentOrReply,
  onToggleLike,
  onOpenThread,
  onEditThread,
  onDeleteThread,
}: ThreadListProps) => {
  if (isLoading) {
    return (
      <Box px={5} py={6}>
        <Text color="gray.400">Memuat thread...</Text>
      </Box>
    );
  }

  if (threads.length === 0) {
    return (
      <Box px={5} py={6}>
        <Text color="gray.400">Belum ada thread.</Text>
      </Box>
    );
  }

  return (
    <>
      {threads.map((thread) => {
        const likeState = likeStateByThreadId[thread.id];
        const isLiked = likeState?.liked ?? false;
        const likeCount = likeState?.count ?? thread._count.likes;
        const replyCount = thread._count?.replies ?? 0;

        return (
          <ThreadCard
            key={thread.id}
            thread={thread}
            comments={commentsByThreadId[thread.id] ?? []}
            isLoadingComments={Boolean(loadingCommentsByThreadId[thread.id])}
            isSubmittingComment={Boolean(submittingCommentByThreadId[thread.id])}
            isOwnThread={thread.created_by === currentUserId}
            isLiked={isLiked}
            likeCount={likeCount}
            replyCount={replyCount}
            relativeTime={formatThreadRelativeTime(thread.created_at)}
            onLoadComments={onLoadComments}
            onCreateCommentOrReply={onCreateCommentOrReply}
            onOpenThread={onOpenThread}
            onToggleLike={onToggleLike}
            onEdit={onEditThread}
            onDelete={onDeleteThread}
          />
        );
      })}
    </>
  );
};

export default ThreadList;
