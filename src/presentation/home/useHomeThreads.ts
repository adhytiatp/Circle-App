import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { threadRepository } from "../../data/thread/threadRepository";
import { buildCreateThreadPayload } from "../../domain/thread/useCases";
import type { Thread, ThreadComment } from "../../domain/thread/entities";
import type { RootState } from "../../store";
import { hydrateThreadLikes, toggleLikeOptimistic } from "../../store/likeSlice";

export const useHomeThreads = () => {
  const dispatch = useDispatch();
  const currentUserId = useSelector((state: RootState) => state.auth.user?.id);
  const likeStateByThreadId = useSelector((state: RootState) => state.likes.byThreadId);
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
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [showImageInput, setShowImageInput] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const commentsByThreadIdRef = useRef<Record<number, ThreadComment[]>>({});

  useEffect(() => {
    commentsByThreadIdRef.current = commentsByThreadId;
  }, [commentsByThreadId]);

  const loadThreads = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");
      const items = await threadRepository.getAll();
      setThreads(items);
      dispatch(hydrateThreadLikes({ threads: items, currentUserId }));
    } catch {
      setError("Gagal memuat thread. Pastikan backend berjalan.");
    } finally {
      setIsLoading(false);
    }
  }, [currentUserId, dispatch]);

  const loadComments = useCallback(async (threadId: number, force = false) => {
    if (!force && commentsByThreadIdRef.current[threadId]) {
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
  }, []);

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_BASE_URL;
    const wsFromEnv = import.meta.env.VITE_WS_BASE_URL;

    let wsUrl = import.meta.env.DEV
      ? "ws://localhost:5000/ws"
      : `${window.location.protocol === "https:" ? "wss" : "ws"}://${window.location.host}/ws`;

    if (wsFromEnv) {
      wsUrl = `${wsFromEnv.replace(/\/$/, "")}/ws`;
    } else if (apiBase && /^https?:\/\//.test(apiBase)) {
      wsUrl = `${apiBase.replace(/\/api\/?$/, "").replace(/^http/, "ws").replace(/\/$/, "")}/ws`;
    }

    let socket: WebSocket | null = null;
    let isCancelled = false;

    const connectTimer = window.setTimeout(() => {
      if (isCancelled) {
        return;
      }

      socket = new WebSocket(wsUrl);

      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data) as {
            event?: string;
            data?: { id?: number; threadId?: number };
          };

          const realtimeEvents = new Set([
            "thread.created",
            "thread.updated",
            "thread.deleted",
            "thread.liked",
            "thread.unliked",
            "thread.comment.created",
          ]);

          if (payload.event && realtimeEvents.has(payload.event)) {
            void loadThreads();
          }

          const changedThreadId = payload.data?.threadId ?? payload.data?.id;
          if (
            typeof changedThreadId === "number" &&
            commentsByThreadIdRef.current[changedThreadId]
          ) {
            void loadComments(changedThreadId, true);
          }
        } catch {
          // Ignore invalid payload from socket.
        }
      };
    }, 0);

    return () => {
      isCancelled = true;
      window.clearTimeout(connectTimer);
      if (!socket) {
        return;
      }

      socket.onopen = null;
      socket.onmessage = null;
      socket.onerror = null;
      socket.onclose = null;

      if (
        socket.readyState === WebSocket.OPEN ||
        socket.readyState === WebSocket.CONNECTING
      ) {
        socket.close();
      }
    };
  }, [loadComments, loadThreads]);

  const createCommentOrReply = async (input: {
    threadId: number;
    content: string;
    imageFile?: File | null;
    imageUrl?: string | null;
    parentReplyId?: number;
  }) => {
    const trimmedContent = input.content.trim();
    const trimmedImageUrl = input.imageUrl?.trim() ?? "";

    if (!trimmedContent && !input.imageFile && !trimmedImageUrl) {
      setError("Komentar tidak boleh kosong.");
      return false;
    }

    try {
      setSubmittingCommentByThreadId((prev) => ({ ...prev, [input.threadId]: true }));
      setError("");

      await threadRepository.createComment(input.threadId, {
        content: trimmedContent || null,
        image: trimmedImageUrl || null,
        imageFile: input.imageFile ?? null,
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
    const payload = buildCreateThreadPayload(content, image, imageFile);

    if (!payload) {
      setError("Thread tidak boleh kosong.");
      return false;
    }

    try {
      setIsSubmitting(true);
      await threadRepository.create(payload);
      setContent("");
      setImage("");
      setImageFile(null);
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

  const toggleThreadLike = async (threadId: number) => {
    const currentLiked = likeStateByThreadId[threadId]?.liked ?? false;
    dispatch(toggleLikeOptimistic({ threadId }));

    try {
      if (currentLiked) {
        await threadRepository.unlike(threadId);
      } else {
        await threadRepository.like(threadId);
      }
    } catch {
      // rollback optimistic update
      dispatch(toggleLikeOptimistic({ threadId }));
      setError("Gagal memperbarui like.");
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

  const editThread = async (threadId: number, content: string) => {
    const trimmedContent = content.trim();
    if (!trimmedContent) {
      setError("Konten thread tidak boleh kosong.");
      return false;
    }

    try {
      setError("");
      await threadRepository.update(threadId, { content: trimmedContent });
      await loadThreads();
      return true;
    } catch {
      setError("Gagal mengedit thread.");
      return false;
    }
  };

  return {
    threads,
    commentsByThreadId,
    loadingCommentsByThreadId,
    submittingCommentByThreadId,
    likeStateByThreadId,
    content,
    setContent,
    image,
    setImage,
    imageFile,
    setImageFile,
    showImageInput,
    setShowImageInput,
    error,
    isLoading,
    isSubmitting,
    loadThreads,
    loadComments,
    createCommentOrReply,
    toggleThreadLike,
    createThread,
    deleteThread,
    editThread,
  };
};
