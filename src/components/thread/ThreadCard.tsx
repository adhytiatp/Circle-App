import { Box, Button, Flex, Image, Input, Text } from "@chakra-ui/react";
import { useState } from "react";
import type { Thread, ThreadComment } from "../../domain/thread/entities";
import { formatThreadRelativeTime } from "../../domain/thread/useCases";
import { getInitials } from "../home";

type ThreadCardProps = {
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
    parentReplyId?: number;
  }) => Promise<boolean>;
  onToggleLike: (threadId: number) => void;
  onDelete: (threadId: number) => void;
};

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
  onToggleLike,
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
          fontWeight="bold">
          {getInitials(authorName)}
        </Flex>

        <Box minW={0} flex={1}>
          <Flex align="flex-start" justify="space-between" gap={2}>
            <Text minW={0} fontSize="sm">
              <Text as="span" fontWeight="semibold" color="gray.100">
                {authorName}
              </Text>{" "}
              <Text as="span" color="gray.500">
                @{thread.author.username}
              </Text>{" "}
              <Text as="span" color="gray.500">
                - {relativeTime}
              </Text>
            </Text>

            {isOwnThread ? (
              <Button
                size="xs"
                variant="outline"
                colorScheme="red"
                onClick={() => onDelete(thread.id)}>
                Delete
              </Button>
            ) : null}
          </Flex>

          {thread.content ? (
            <Text
              mt={1}
              whiteSpace="pre-wrap"
              fontSize="15px"
              lineHeight="1.6"
              color="gray.200">
              {thread.content}
            </Text>
          ) : null}

          {thread.image ? (
            <Image
              src={thread.image}
              alt="Thread image"
              mt={3}
              maxH="fit-content"
              w="fit-content"
              rounded="2xl"
              border="1px solid"
              borderColor="gray.700"
              objectFit="cover"
            />
          ) : null}

          <Flex mt={3} align="center" gap={3}>
            <Button
              size="sm"
              variant={isLiked ? "solid" : "outline"}
              colorScheme={isLiked ? "red" : "gray"}
              onClick={() => onToggleLike(thread.id)}>
              {isLiked ? `Liked (${likeCount})` : `Like (${likeCount})`}
            </Button>
            <Button
              size="sm"
              variant="outline"
              colorScheme="gray"
              onClick={handleToggleComments}>
              Reply ({replyCount})
            </Button>
          </Flex>

          {isCommentOpen ? (
            <Box
              mt={4}
              rounded="xl"
              border="1px solid"
              borderColor="gray.700"
              bg="gray.900"
              p={3}>
              <Flex gap={2}>
                <Input
                  value={newComment}
                  onChange={(event) => setNewComment(event.target.value)}
                  placeholder="Tulis komentar..."
                  size="sm"
                  bg="gray.800"
                  borderColor="gray.600"
                />
                <Button
                  size="sm"
                  colorScheme="green"
                  loading={isSubmittingComment}
                  onClick={handleSubmitComment}>
                  Kirim
                </Button>
              </Flex>

              {isLoadingComments ? (
                <Text mt={3} fontSize="sm" color="gray.400">
                  Memuat komentar...
                </Text>
              ) : null}

              {!isLoadingComments && comments.length === 0 ? (
                <Text mt={3} fontSize="sm" color="gray.400">
                  Belum ada komentar.
                </Text>
              ) : null}

              {comments.map((comment) => (
                <Box
                  key={comment.id}
                  mt={3}
                  rounded="md"
                  border="1px solid"
                  borderColor="gray.700"
                  p={3}>
                  <Text fontSize="sm" color="gray.300">
                    <Text as="span" fontWeight="bold">
                      @{comment.user.username}
                    </Text>{" "}
                    <Text as="span" color="gray.500">
                      {formatThreadRelativeTime(comment.created_at)}
                    </Text>
                  </Text>
                  {comment.content ? (
                    <Text mt={1} fontSize="sm" color="gray.200">
                      {comment.content}
                    </Text>
                  ) : null}

                  <Button
                    mt={2}
                    size="xs"
                    variant="ghost"
                    colorScheme="gray"
                    onClick={() =>
                      setReplyTargetId((prev) =>
                        prev === comment.id ? null : comment.id,
                      )
                    }>
                    Balas
                  </Button>

                  {replyTargetId === comment.id ? (
                    <Flex mt={2} gap={2}>
                      <Input
                        value={replyText}
                        onChange={(event) => setReplyText(event.target.value)}
                        placeholder={`Balas @${comment.user.username}...`}
                        size="sm"
                        bg="gray.800"
                        borderColor="gray.600"
                      />
                      <Button
                        size="sm"
                        colorScheme="green"
                        loading={isSubmittingComment}
                        onClick={handleSubmitReply}>
                        Kirim
                      </Button>
                    </Flex>
                  ) : null}

                  {comment.replies.length > 0 ? (
                    <Box
                      mt={2}
                      borderLeft="2px solid"
                      borderColor="gray.700"
                      pl={3}>
                      {comment.replies.map((reply) => (
                        <Box key={reply.id} mt={2}>
                          <Text fontSize="xs" color="gray.300">
                            <Text as="span" fontWeight="bold">
                              @{reply.user.username}
                            </Text>{" "}
                            <Text as="span" color="gray.500">
                              {formatThreadRelativeTime(reply.created_at)}
                            </Text>
                          </Text>
                          {reply.content ? (
                            <Text mt={1} fontSize="sm" color="gray.200">
                              {reply.content}
                            </Text>
                          ) : null}
                        </Box>
                      ))}
                    </Box>
                  ) : null}
                </Box>
              ))}
            </Box>
          ) : null}
        </Box>
      </Flex>
    </Box>
  );
};

export default ThreadCard;
