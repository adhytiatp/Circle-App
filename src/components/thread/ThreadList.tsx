import { Box, Text } from "@chakra-ui/react";
import type { Thread } from "../../domain/thread/entities";
import { formatThreadRelativeTime } from "../../domain/thread/useCases";
import ThreadCard from "./ThreadCard";

type ThreadListProps = {
  threads: Thread[];
  likeStateByThreadId: Record<number, { liked: boolean; count: number }>;
  isLoading: boolean;
  currentUserId?: number;
  onToggleLike: (threadId: number) => Promise<void>;
  onOpenThread: (threadId: number) => void;
  onEditThread: (threadId: number) => void;
  onDeleteThread: (threadId: number) => void;
};

const ThreadList = ({
  threads,
  likeStateByThreadId,
  isLoading,
  currentUserId,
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
            isOwnThread={thread.created_by === currentUserId}
            isLiked={isLiked}
            likeCount={likeCount}
            replyCount={replyCount}
            relativeTime={formatThreadRelativeTime(thread.created_at)}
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
