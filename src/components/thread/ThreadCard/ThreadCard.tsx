import { Box, Flex } from "@chakra-ui/react";
import { useState } from "react";
import { getInitials } from "../../home";
import ThreadCardActions from "./ThreadCardActions";
import ThreadCardContent from "./ThreadCardContent";
import ThreadCardHeader from "./ThreadCardHeader";
import ThreadCommentsPanel from "./ThreadCommentsPanel";
import type { ThreadCardProps } from "./types";

const ThreadCard = ({
  thread,
  comments,
  isLoadingComments,
  isSubmittingComment,
  isOwnThread,
  isLiked,
  likeCount,
  replyCount,
  relativeTime,
  onLoadComments,
  onCreateCommentOrReply,
  onOpenThread,
  onToggleLike,
  onEdit,
  onDelete,
}: ThreadCardProps) => {
  const authorName = thread.author.full_name || thread.author.username;
  const [isCommentOpen, setIsCommentOpen] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [replyTargetId, setReplyTargetId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState("");

  const handleToggleComments = async () => {
    const nextOpen = !isCommentOpen;
    setIsCommentOpen(nextOpen);

    if (nextOpen) {
      await onLoadComments(thread.id);
    }
  };

  const handleSubmitComment = async () => {
    const success = await onCreateCommentOrReply({
      threadId: thread.id,
      content: newComment,
    });

    if (success) {
      setNewComment("");
    }
  };

  const handleSubmitReply = async () => {
    if (!replyTargetId) {
      return;
    }

    const success = await onCreateCommentOrReply({
      threadId: thread.id,
      parentReplyId: replyTargetId,
      content: replyText,
    });

    if (success) {
      setReplyText("");
      setReplyTargetId(null);
    }
  };

  const handleToggleReplyTarget = (commentId: number) => {
    setReplyTargetId((prev) => (prev === commentId ? null : commentId));
  };

  return (
    <Box borderBottom="1px solid" borderColor="gray.700" px={5} py={4}>
      <Flex gap={3}>
        <Flex
          h="40px"
          w="40px"
          shrink={0}
          align="center"
          justify="center"
          rounded="full"
          bgGradient="linear(to-br, orange.200, pink.200, cyan.200)"
          color="gray.900"
          fontSize="xs"
          fontWeight="bold"
        >
          {getInitials(authorName)}
        </Flex>

        <Box minW={0} flex={1}>
          <ThreadCardHeader
            thread={thread}
            authorName={authorName}
            relativeTime={relativeTime}
            isOwnThread={isOwnThread}
            onEdit={onEdit}
            onDelete={onDelete}
          />

          <ThreadCardContent thread={thread} />

          <ThreadCardActions
            threadId={thread.id}
            isLiked={isLiked}
            likeCount={likeCount}
            replyCount={replyCount}
            onOpenThread={onOpenThread}
            onToggleLike={onToggleLike}
            onToggleComments={handleToggleComments}
          />

          {isCommentOpen ? (
            <ThreadCommentsPanel
              comments={comments}
              isLoadingComments={isLoadingComments}
              isSubmittingComment={isSubmittingComment}
              newComment={newComment}
              replyTargetId={replyTargetId}
              replyText={replyText}
              onNewCommentChange={setNewComment}
              onReplyTextChange={setReplyText}
              onSubmitComment={handleSubmitComment}
              onSubmitReply={handleSubmitReply}
              onToggleReplyTarget={handleToggleReplyTarget}
            />
          ) : null}
        </Box>
      </Flex>
    </Box>
  );
};

export default ThreadCard;
