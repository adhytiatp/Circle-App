import type { CreateThreadInput } from "./entities";

export const buildCreateThreadPayload = (
  content: string,
  image: string,
  imageFile: File | null,
): CreateThreadInput | null => {
  const trimmedContent = content.trim();
  const trimmedImage = image.trim();

  if (!trimmedContent && !trimmedImage && !imageFile) {
    return null;
  }

  return {
    content: trimmedContent || null,
    image: trimmedImage || null,
    imageFile,
  };
};

export const formatThreadRelativeTime = (dateString: string) => {
  const then = new Date(dateString).getTime();
  const now = Date.now();
  const diffHours = Math.floor((now - then) / (1000 * 60 * 60));

  if (diffHours < 1) return "baru saja";
  if (diffHours < 24) return `${diffHours}h`;

  return `${Math.floor(diffHours / 24)}d`;
};
