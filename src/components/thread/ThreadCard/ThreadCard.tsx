import { Box, Flex } from "@chakra-ui/react";
import { getInitials } from "../../home";
import ThreadCardActions from "./ThreadCardActions";
import ThreadCardContent from "./ThreadCardContent";
import ThreadCardHeader from "./ThreadCardHeader";
import type { ThreadCardProps } from "./types";

const ThreadCard = ({
  thread,
  isOwnThread,
  currentUserPhotoProfile,
  isLiked,
  likeCount,
  replyCount,
  relativeTime,
  onOpenThread,
  onToggleLike,
  onEdit,
  onDelete,
}: ThreadCardProps) => {
  const authorName = thread.author.full_name || thread.author.username;
  const authorPhoto =
    thread.author.photo_profile || (isOwnThread ? currentUserPhotoProfile : null);

  return (
    <Box borderBottom="1px solid" borderColor="gray.700" px={5} py={4}>
      <Flex gap={3}>
        <Flex
          h="40px"
          w="40px"
          shrink={0}
          align="center"
          justify="center"
          overflow="hidden"
          rounded="full"
          bgGradient="linear(to-br, orange.200, pink.200, cyan.200)"
          color="gray.900"
          fontSize="xs"
          fontWeight="bold"
        >
          {authorPhoto ? (
            <img
              src={authorPhoto}
              alt={authorName}
              className="h-full w-full object-cover"
            />
          ) : (
            getInitials(authorName)
          )}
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

          <ThreadCardContent thread={thread} onOpenThread={onOpenThread} />

          <ThreadCardActions
            threadId={thread.id}
            isLiked={isLiked}
            likeCount={likeCount}
            replyCount={replyCount}
            onOpenThread={onOpenThread}
            onToggleLike={onToggleLike}
          />
        </Box>
      </Flex>
    </Box>
  );
};

export default ThreadCard;
