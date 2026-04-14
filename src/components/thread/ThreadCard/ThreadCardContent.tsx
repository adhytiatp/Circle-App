import { Image, Text } from "@chakra-ui/react";
import type { Thread } from "../../../domain/thread/entities";

type ThreadCardContentProps = {
  thread: Thread;
};

const ThreadCardContent = ({ thread }: ThreadCardContentProps) => {
  return (
    <>
      {thread.content ? (
        <Text mt={1} whiteSpace="pre-wrap" fontSize="15px" lineHeight="1.6" color="gray.200">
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
        />
      ) : null}
    </>
  );
};

export default ThreadCardContent;
