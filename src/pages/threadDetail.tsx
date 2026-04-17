import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import type { RootState } from "../store";
import { logout } from "../store/authSlice";
import { clearProfile } from "../store/profileSlice";
import { threadRepository } from "../data/thread/threadRepository";
import type { ThreadDetail as ThreadDetailEntity } from "../domain/thread/entities";
import {
  LeftSidebar,
  RightSidebar,
} from "../components/home";
import { ThreadDetailContent } from "../components/thread";
import { useSuggestedUsers } from "../presentation/home/useSuggestedUsers";
import { hydrateThreadLikes, toggleLikeOptimistic } from "../store/likeSlice";

const ThreadDetail = () => {
  const replyImageInputRef = useRef<HTMLInputElement | null>(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { threadId } = useParams();
  const authUser = useSelector((state: RootState) => state.auth.user);
  const profile = useSelector((state: RootState) => state.profile.data);
  const likeStateByThreadId = useSelector(
    (state: RootState) => state.likes.byThreadId,
  );
  const [thread, setThread] = useState<ThreadDetailEntity | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [replyContent, setReplyContent] = useState("");
  const [replyImageFile, setReplyImageFile] = useState<File | null>(null);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const {
    suggestedUsers,
    isLoadingSuggestedUsers,
    suggestedUsersError,
    updatingSuggestedUserId,
    toggleFollowSuggestedUser,
  } = useSuggestedUsers();

  const parsedThreadId = Number(threadId);

  const displayName = useMemo(() => {
    if (!profile) return "Guest";
    return profile.full_name || profile.username;
  }, [profile]);
  const profilePhoto = profile?.photo_profile ?? null;

  const replyImagePreviewUrl = useMemo(() => {
    if (!replyImageFile) {
      return null;
    }
    return URL.createObjectURL(replyImageFile);
  }, [replyImageFile]);

  useEffect(() => {
    if (!replyImagePreviewUrl?.startsWith("blob:")) {
      return;
    }

    return () => {
      URL.revokeObjectURL(replyImagePreviewUrl);
    };
  }, [replyImagePreviewUrl]);

  const loadThreadDetail = useCallback(async () => {
    if (!Number.isInteger(parsedThreadId)) {
      setError("ID thread tidak valid.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError("");
      const detail = await threadRepository.getDetail(parsedThreadId);
      setThread(detail);
      dispatch(
        hydrateThreadLikes({
          threads: [
            {
              id: detail.id,
              content: detail.content,
              image: detail.image,
              created_at: detail.created_at,
              created_by: detail.created_by,
              author: detail.author,
              likes: detail.likes.map((like) => ({
                id: like.id,
                user_id: like.user_id,
                user: {
                  id: like.user.id,
                  username: like.user.username,
                  full_name: like.user.full_name,
                },
              })),
              _count: detail._count,
            },
          ],
          currentUserId: authUser?.id,
        }),
      );
    } catch {
      setError("Gagal memuat detail thread.");
    } finally {
      setIsLoading(false);
    }
  }, [authUser?.id, dispatch, parsedThreadId]);

  useEffect(() => {
    void loadThreadDetail();
  }, [loadThreadDetail]);

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_BASE_URL;
    const wsFromEnv = import.meta.env.VITE_WS_BASE_URL;

    let wsUrl = import.meta.env.DEV
      ? "ws://localhost:5000/ws"
      : `${window.location.protocol === "https:" ? "wss" : "ws"}://${window.location.host}/ws`;

    if (wsFromEnv) {
      wsUrl = `${wsFromEnv.replace(/\/$/, "")}/ws`;
    } else if (apiBase && /^https?:\/\//.test(apiBase)) {
      wsUrl = `${apiBase
        .replace(/\/api\/?$/, "")
        .replace(/^http/, "ws")
        .replace(/\/$/, "")}/ws`;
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

          const changedThreadId = payload.data?.threadId ?? payload.data?.id;
          if (changedThreadId !== parsedThreadId) {
            return;
          }

          const realtimeEvents = new Set([
            "thread.updated",
            "thread.deleted",
            "thread.liked",
            "thread.unliked",
            "thread.comment.created",
            "thread.comment.updated",
            "thread.comment.deleted",
          ]);

          if (payload.event && realtimeEvents.has(payload.event)) {
            void loadThreadDetail();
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
  }, [loadThreadDetail, parsedThreadId]);

  const handleSubmitReply = async (event: React.FormEvent) => {
    event.preventDefault();

    const trimmedContent = replyContent.trim();
    if (!trimmedContent && !replyImageFile) {
      setError("Reply tidak boleh kosong.");
      return;
    }

    if (!Number.isInteger(parsedThreadId)) {
      setError("ID thread tidak valid.");
      return;
    }

    try {
      setIsSubmittingReply(true);
      setError("");
      await threadRepository.createComment(parsedThreadId, {
        content: trimmedContent || null,
        image: null,
        imageFile: replyImageFile,
      });
      setReplyContent("");
      setReplyImageFile(null);
      if (replyImageInputRef.current) {
        replyImageInputRef.current.value = "";
      }
      await loadThreadDetail();
    } catch {
      setError("Gagal mengirim reply.");
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const handleToggleLike = async () => {
    if (!thread) return;

    const currentLiked = likeStateByThreadId[thread.id]?.liked ?? false;
    dispatch(toggleLikeOptimistic({ threadId: thread.id }));

    try {
      if (currentLiked) {
        await threadRepository.unlike(thread.id);
      } else {
        await threadRepository.like(thread.id);
      }
    } catch {
      dispatch(toggleLikeOptimistic({ threadId: thread.id }));
      setError("Gagal memperbarui like.");
      return;
    }

    await loadThreadDetail();
  };

  const handleUpdateReply = async (
    threadId: number,
    replyId: number,
    content: string,
  ) => {
    try {
      setError("");
      await threadRepository.updateComment(threadId, replyId, {
        content: content.trim() || null,
      });
      await loadThreadDetail();
    } catch {
      setError("Gagal mengubah reply.");
      throw new Error("Failed to update reply");
    }
  };

  const handleDeleteReply = async (threadId: number, replyId: number) => {
    try {
      setError("");
      await threadRepository.deleteComment(threadId, replyId);
      await loadThreadDetail();
    } catch {
      setError("Gagal menghapus reply.");
      throw new Error("Failed to delete reply");
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1014] text-[#f5f5f5]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1400px]">
        <LeftSidebar
          onLogout={() => {
            dispatch(logout());
            dispatch(clearProfile());
          }}
        />

        <main className="min-w-0 flex-1 border-x border-zinc-800">
          <header className="flex items-center gap-3 border-b border-zinc-800 px-5 py-4">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="rounded-full border border-zinc-700 px-3 py-1 text-sm text-zinc-300 transition hover:bg-zinc-800">
              Back
            </button>
            <h1 className="text-[30px] font-bold leading-none">Status</h1>
          </header>

          <ThreadDetailContent
            isLoading={isLoading}
            error={error}
            thread={thread}
            likeStateByThreadId={likeStateByThreadId}
            onToggleLike={() => {
              void handleToggleLike();
            }}
            authUserId={authUser?.id}
            profilePhoto={profilePhoto}
            displayName={displayName}
            replyContent={replyContent}
            onChangeReplyContent={setReplyContent}
            replyImagePreviewUrl={replyImagePreviewUrl}
            replyImageInputRef={replyImageInputRef}
            onChangeReplyImage={setReplyImageFile}
            onOpenReplyImagePicker={() => replyImageInputRef.current?.click()}
            onClearReplyImage={() => {
              setReplyImageFile(null);
              if (replyImageInputRef.current) {
                replyImageInputRef.current.value = "";
              }
            }}
            onSubmitReply={handleSubmitReply}
            isSubmittingReply={isSubmittingReply}
            onUpdateReply={handleUpdateReply}
            onDeleteReply={handleDeleteReply}
          />
        </main>

        <RightSidebar
          users={suggestedUsers}
          isLoading={isLoadingSuggestedUsers}
          error={suggestedUsersError}
          updatingUserId={updatingSuggestedUserId}
          onToggleFollow={toggleFollowSuggestedUser}
        />
      </div>
    </div>
  );
};

export default ThreadDetail;
