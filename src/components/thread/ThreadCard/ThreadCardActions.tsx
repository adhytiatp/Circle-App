import { Flex } from "@chakra-ui/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faComment, faHeart, faUpRightFromSquare } from "@fortawesome/free-solid-svg-icons";

type ThreadCardActionsProps = {
  threadId: number;
  isLiked: boolean;
  likeCount: number;
  replyCount: number;
  onOpenThread: (threadId: number) => void;
  onToggleLike: (threadId: number) => Promise<void>;
  onToggleComments: () => Promise<void>;
};

const ThreadCardActions = ({
  threadId,
  isLiked,
  likeCount,
  replyCount,
  onOpenThread,
  onToggleLike,
  onToggleComments,
}: ThreadCardActionsProps) => {
  return (
    <Flex mt={3} align="center" gap={5} color="gray.500" fontSize="sm">
      <button
        type="button"
        onClick={() => void onToggleLike(threadId)}
        className="flex items-center gap-2 transition hover:text-red-400"
      >
        <FontAwesomeIcon icon={faHeart} className={isLiked ? "text-red-500" : ""} />
        <span>{likeCount}</span>
      </button>

      <button
        type="button"
        onClick={() => void onToggleComments()}
        className="flex items-center gap-2 transition hover:text-zinc-200"
      >
        <FontAwesomeIcon icon={faComment} />
        <span>{replyCount} Replies</span>
      </button>

      <button
        type="button"
        onClick={() => onOpenThread(threadId)}
        className="flex items-center gap-2 transition hover:text-[#00c33f]"
      >
        <FontAwesomeIcon icon={faUpRightFromSquare} />
        <span>Detail</span>
      </button>
    </Flex>
  );
};

export default ThreadCardActions;
