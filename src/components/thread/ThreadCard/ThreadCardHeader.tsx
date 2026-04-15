import { Box, Button, Flex, Text } from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { Thread } from "../../../domain/thread/entities";

type ThreadCardHeaderProps = {
  thread: Thread;
  authorName: string;
  relativeTime: string;
  isOwnThread: boolean;
  onEdit: (threadId: number) => void;
  onDelete: (threadId: number) => void;
};

const ThreadCardHeader = ({
  thread,
  authorName,
  relativeTime,
  isOwnThread,
  onEdit,
  onDelete,
}: ThreadCardHeaderProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    const handleOutsideClick = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isMenuOpen]);

  const handleEdit = () => {
    setIsMenuOpen(false);
    onEdit(thread.id);
  };

  const handleDelete = () => {
    setIsMenuOpen(false);
    onDelete(thread.id);
  };

  return (
    <Flex align="flex-start" justify="space-between" gap={2}>
      <Text minW={0} fontSize="sm">
        <Link
          to={`/profile/${thread.author.username}`}
          className="font-semibold text-zinc-100 hover:underline"
        >
          {authorName}
        </Link>{" "}
        <Link
          to={`/profile/${thread.author.username}`}
          className="text-zinc-500 hover:underline"
        >
          @{thread.author.username}
        </Link>{" "}
        <Text as="span" className="text-zinc-500">
          - {relativeTime}
        </Text>
      </Text>

      {isOwnThread ? (
        <Box ref={menuRef} position="relative">
          <Button
            size="xs"
            minW="unset"
            h="24px"
            px={2.5}
            variant="ghost"
            color="gray.300"
            _hover={{ bg: "whiteAlpha.100", color: "gray.100" }}
            onClick={() => setIsMenuOpen((prev) => !prev)}
          >
            ...
          </Button>
          {isMenuOpen ? (
            <Box
              position="absolute"
              right={0}
              top="28px"
              zIndex={20}
              minW="140px"
              overflow="hidden"
              rounded="lg"
              border="1px solid"
              borderColor="whiteAlpha.200"
              bg="#20232b"
              boxShadow="0 12px 28px rgba(0,0,0,0.45)"
            >
              <Button
                w="full"
                justifyContent="flex-start"
                rounded="none"
                variant="ghost"
                h="40px"
                px={3}
                fontSize="sm"
                fontWeight="medium"
                color="gray.100"
                _hover={{ bg: "whiteAlpha.100" }}
                onClick={handleEdit}
              >
                Edit
              </Button>
              <Button
                w="full"
                justifyContent="flex-start"
                rounded="none"
                variant="ghost"
                h="40px"
                px={3}
                fontSize="sm"
                fontWeight="medium"
                color="red.300"
                borderTop="1px solid"
                borderColor="whiteAlpha.100"
                _hover={{ bg: "rgba(239,68,68,0.18)", color: "red.200" }}
                onClick={handleDelete}
              >
                Delete
              </Button>
            </Box>
          ) : null}
        </Box>
      ) : null}
    </Flex>
  );
};

export default ThreadCardHeader;
