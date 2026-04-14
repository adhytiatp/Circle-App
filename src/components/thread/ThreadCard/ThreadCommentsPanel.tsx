import { Box, Button, Flex, Input, Text } from "@chakra-ui/react";
import type { ThreadComment } from "../../../domain/thread/entities";
import { formatThreadRelativeTime } from "../../../domain/thread/useCases";

type ThreadCommentsPanelProps = {
  comments: ThreadComment[];
  isLoadingComments: boolean;
  isSubmittingComment: boolean;
  newComment: string;
  replyTargetId: number | null;
  replyText: string;
  onNewCommentChange: (value: string) => void;
  onReplyTextChange: (value: string) => void;
  onSubmitComment: () => Promise<void>;
  onSubmitReply: () => Promise<void>;
  onToggleReplyTarget: (commentId: number) => void;
};

const ThreadCommentsPanel = ({
  comments,
  isLoadingComments,
  isSubmittingComment,
  newComment,
  replyTargetId,
  replyText,
  onNewCommentChange,
  onReplyTextChange,
  onSubmitComment,
  onSubmitReply,
  onToggleReplyTarget,
}: ThreadCommentsPanelProps) => {
  return (
    <Box mt={4} rounded="xl" border="1px solid" borderColor="gray.700" bg="gray.900" p={3}>
      <Flex gap={2}>
        <Input
          value={newComment}
          onChange={(event) => onNewCommentChange(event.target.value)}
          placeholder="Tulis komentar..."
          size="sm"
          bg="gray.800"
          borderColor="gray.600"
        />
        <Button size="sm" colorScheme="green" loading={isSubmittingComment} onClick={onSubmitComment}>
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
        <Box key={comment.id} mt={3} rounded="md" border="1px solid" borderColor="gray.700" p={3}>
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
            onClick={() => onToggleReplyTarget(comment.id)}
          >
            Balas
          </Button>

          {replyTargetId === comment.id ? (
            <Flex mt={2} gap={2}>
              <Input
                value={replyText}
                onChange={(event) => onReplyTextChange(event.target.value)}
                placeholder={`Balas @${comment.user.username}...`}
                size="sm"
                bg="gray.800"
                borderColor="gray.600"
              />
              <Button
                size="sm"
                colorScheme="green"
                loading={isSubmittingComment}
                onClick={onSubmitReply}
              >
                Kirim
              </Button>
            </Flex>
          ) : null}

          {comment.replies.length > 0 ? (
            <Box mt={2} borderLeft="2px solid" borderColor="gray.700" pl={3}>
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
  );
};

export default ThreadCommentsPanel;
