import { Image, Text } from "@chakra-ui/react";
import type { Thread } from "../../../domain/thread/entities";

type ThreadCardContentProps = {
  thread: Thread;
  onOpenThread: (threadId: number) => void;
};

const ThreadCardContent = ({ thread, onOpenThread }: ThreadCardContentProps) => {
  return (
    <>
      {thread.content ? (
        <Text
          mt={1}
          whiteSpace="pre-wrap"
          fontSize="15px"
          lineHeight="1.6"
          className="text-zinc-200"
        >
          {thread.content}
        </Text>
      ) : null}

      {thread.image ? (
        <Image
          src={thread.image}
          alt="Thread image"
          mt={3}
          maxH="420px"
          w="auto"
          maxW="full"
          rounded="2xl"
          border="1px solid"
          borderColor="gray.700"
          objectFit="contain"
          cursor="pointer"
          transition="all 0.2s ease"
          _hover={{ borderColor: "gray.500", opacity: 0.95 }}
          onClick={() => onOpenThread(thread.id)}
        />
      ) : null}
    </>
  );
};

export default ThreadCardContent;
