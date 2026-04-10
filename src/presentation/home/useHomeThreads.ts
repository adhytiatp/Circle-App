import { useCallback, useState } from "react";
import { threadRepository } from "../../data/thread/threadRepository";
import { buildCreateThreadPayload } from "../../domain/thread/useCases";
import type { Thread, ThreadComment } from "../../domain/thread/entities";

export const useHomeThreads = () => {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [commentsByThreadId, setCommentsByThreadId] = useState<Record<number, ThreadComment[]>>({});
  const [loadingCommentsByThreadId, setLoadingCommentsByThreadId] = useState<
    Record<number, boolean>
  >({});
  const [submittingCommentByThreadId, setSubmittingCommentByThreadId] = useState<
    Record<number, boolean>
  >({});
  const [content, setContent] = useState("");
  const [image, setImage] = useState("");
  const [showImageInput, setShowImageInput] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadThreads = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");
      const items = await threadRepository.getAll();
      setThreads(items);
    } catch {
      setError("Gagal memuat thread. Pastikan backend berjalan.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadComments = useCallback(async (threadId: number, force = false) => {
    if (!force && commentsByThreadId[threadId]) {
      return;
    }

    try {
      setLoadingCommentsByThreadId((prev) => ({ ...prev, [threadId]: true }));
      setError("");
      const comments = await threadRepository.getComments(threadId);
      setCommentsByThreadId((prev) => ({ ...prev, [threadId]: comments }));
    } catch {
      setError("Gagal memuat komentar.");
    } finally {
      setLoadingCommentsByThreadId((prev) => ({ ...prev, [threadId]: false }));
    }
  }, [commentsByThreadId]);

  const createCommentOrReply = async (input: {
    threadId: number;
    content: string;
    parentReplyId?: number;
  }) => {
    const trimmedContent = input.content.trim();

    if (!trimmedContent) {
      setError("Komentar tidak boleh kosong.");
      return false;
    }

    try {
      setSubmittingCommentByThreadId((prev) => ({ ...prev, [input.threadId]: true }));
      setError("");

      await threadRepository.createComment(input.threadId, {
        content: trimmedContent,
        image: null,
        parentReplyId: input.parentReplyId,
      });

      await loadComments(input.threadId, true);
      await loadThreads();
      return true;
    } catch {
      setError("Gagal mengirim komentar.");
      return false;
    } finally {
      setSubmittingCommentByThreadId((prev) => ({ ...prev, [input.threadId]: false }));
    }
  };

  const createThread = async () => {
    setError("");
    const payload = buildCreateThreadPayload(content, image);

    if (!payload) {
      setError("Thread tidak boleh kosong.");
      return false;
    }

    try {
      setIsSubmitting(true);
      await threadRepository.create(payload);
      setContent("");
      setImage("");
      setShowImageInput(false);
      await loadThreads();
      return true;
    } catch {
      setError("Gagal membuat thread.");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteThread = async (threadId: number) => {
    try {
      await threadRepository.remove(threadId);
      setThreads((prev) => prev.filter((thread) => thread.id !== threadId));
      setCommentsByThreadId((prev) => {
        const next = { ...prev };
        delete next[threadId];
        return next;
      });
    } catch {
      setError("Gagal menghapus thread.");
    }
  };

  return {
    threads,
    commentsByThreadId,
    loadingCommentsByThreadId,
    submittingCommentByThreadId,
    content,
    setContent,
    image,
    setImage,
    showImageInput,
    setShowImageInput,
    error,
    isLoading,
    isSubmitting,
    loadThreads,
    loadComments,
    createCommentOrReply,
    createThread,
    deleteThread,
  };
};
