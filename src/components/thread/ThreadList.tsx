import { Box, Text } from "@chakra-ui/react";
import { useMemo, useState } from "react";
import type { Thread, ThreadComment } from "../../domain/thread/entities";
import { formatThreadRelativeTime } from "../../domain/thread/useCases";
import ThreadCard from "./ThreadCard";

type ThreadListProps = {
  threads: Thread[];
  commentsByThreadId: Record<number, ThreadComment[]>;
  loadingCommentsByThreadId: Record<number, boolean>;
  submittingCommentByThreadId: Record<number, boolean>;
  isLoading: boolean;
  currentUserId?: number;
  onLoadComments: (threadId: number) => Promise<void>;
  onCreateCommentOrReply: (input: {
    threadId: number;
    content: string;
    parentReplyId?: number;
  }) => Promise<boolean>;
  onDeleteThread: (threadId: number) => void;
};

const ThreadList = ({
  threads,
  commentsByThreadId,
  loadingCommentsByThreadId,
  submittingCommentByThreadId,
  isLoading,
  currentUserId,
  onLoadComments,
  onCreateCommentOrReply,
  onDeleteThread,
}: ThreadListProps) => {
  const [likedThreadIds, setLikedThreadIds] = useState<number[]>([]);

  const likedSet = useMemo(() => new Set(likedThreadIds), [likedThreadIds]);

  const toggleLike = (threadId: number) => {
    setLikedThreadIds((prev) =>
      prev.includes(threadId)
        ? prev.filter((id) => id !== threadId)
        : [...prev, threadId],
    );
  };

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
        const baseLikeCount = 20 + (thread.id % 280);
        const isLiked = likedSet.has(thread.id);
        const likeCount = isLiked ? baseLikeCount + 1 : baseLikeCount;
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
            onToggleLike={toggleLike}
            onDelete={onDeleteThread}
          />
        );
      })}
    </>
  );
};

export default ThreadList;
