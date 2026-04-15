import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { Box, Text } from "@chakra-ui/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faComment, faHeart, faImage } from "@fortawesome/free-solid-svg-icons";
import type { RootState } from "../store";
import { logout } from "../store/authSlice";
import { threadRepository } from "../data/thread/threadRepository";
import type { ThreadDetail as ThreadDetailEntity } from "../domain/thread/entities";
import { formatThreadRelativeTime } from "../domain/thread/useCases";
import {
  LeftSidebar,
  MyProfileCard,
  SuggestedCard,
  getInitials,
} from "../components/home";
import { suggestedUsers } from "../presentation/home/constants";
import { hydrateThreadLikes, toggleLikeOptimistic } from "../store/likeSlice";

const ThreadDetail = () => {
  const replyImageInputRef = useRef<HTMLInputElement | null>(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { threadId } = useParams();
  const user = useSelector((state: RootState) => state.auth.user);
  const likeStateByThreadId = useSelector(
    (state: RootState) => state.likes.byThreadId,
  );
  const [thread, setThread] = useState<ThreadDetailEntity | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [replyContent, setReplyContent] = useState("");
  const [replyImageFile, setReplyImageFile] = useState<File | null>(null);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  const parsedThreadId = Number(threadId);

  const displayName = useMemo(() => {
    if (!user) return "Guest";
    return user.full_name || user.username;
  }, [user]);

  const profileHandle = useMemo(() => {
    if (!user) return "@guest";
    return `@${user.username}`;
  }, [user]);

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
          currentUserId: user?.id,
        }),
      );
    } catch {
      setError("Gagal memuat detail thread.");
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, parsedThreadId, user?.id]);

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

  return (
    <div className="min-h-screen bg-[#0f1014] text-[#f5f5f5]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1400px]">
        <LeftSidebar onLogout={() => dispatch(logout())} />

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

          {isLoading ? (
            <Box px={5} py={6}>
              <Text color="gray.400">Memuat detail thread...</Text>
            </Box>
          ) : null}

          {error ? (
            <Box
              borderBottom="1px solid"
              borderColor="red.900"
              bg="red.950"
              px={5}
              py={3}>
              <Text fontSize="sm" color="red.300">
                {error}
              </Text>
            </Box>
          ) : null}

          {!isLoading && !error && thread ? (
            <>
              <section className="border-b border-zinc-800 px-5 py-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#f5b5b5] via-[#f3e58a] to-[#8be5d3] text-sm font-bold text-zinc-900">
                    {getInitials(
                      thread.author.full_name || thread.author.username,
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 text-sm">
                      <span className="font-semibold text-zinc-100">
                        {thread.author.full_name || thread.author.username}
                      </span>
                      <span className="text-zinc-500">
                        @{thread.author.username}
                      </span>
                      <span className="text-zinc-600">-</span>
                      <span className="text-zinc-500">
                        {formatThreadRelativeTime(thread.created_at)}
                      </span>
                    </div>

                    {thread.content ? (
                      <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-zinc-200">
                        {thread.content}
                      </p>
                    ) : null}

                    {thread.image ? (
                      <img
                        src={thread.image}
                        alt="thread"
                        className="mt-3 max-h-[420px] w-auto max-w-full rounded-2xl border border-zinc-700 object-contain"
                      />
                    ) : null}

                    <div className="mt-4 flex items-center gap-5 text-sm text-zinc-400">
                      <button
                        type="button"
                        onClick={() => void handleToggleLike()}
                        className="flex items-center gap-2 transition hover:text-red-400">
                        <FontAwesomeIcon
                          icon={faHeart}
                          className={
                            (likeStateByThreadId[thread.id]?.liked ?? false)
                              ? "text-red-500"
                              : ""
                          }
                        />
                        <span>
                          {likeStateByThreadId[thread.id]?.count ??
                            thread._count.likes}
                        </span>
                      </button>
                      <span className="flex items-center gap-2">
                        <FontAwesomeIcon icon={faComment} />
                        <span>{thread._count.replies} Replies</span>
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              <section className="border-b border-zinc-800 px-5 py-3">
                <form onSubmit={handleSubmitReply}>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#f5b5b5] via-[#f3e58a] to-[#8be5d3] text-sm font-bold text-zinc-900">
                      {getInitials(displayName)}
                    </div>

                    <div className="flex-1">
                      <input
                        value={replyContent}
                        onChange={(event) =>
                          setReplyContent(event.target.value)
                        }
                        placeholder="Type your reply!"
                        className="w-full border-none bg-transparent text-lg text-zinc-200 placeholder:text-zinc-500 focus:outline-none"
                      />
                    </div>

                    <input
                      ref={replyImageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(event) => {
                        const file = event.target.files?.[0] ?? null;
                        setReplyImageFile(file);
                      }}
                      className="hidden"
                    />

                    <button
                      type="button"
                      onClick={() => replyImageInputRef.current?.click()}
                      className="image-upload-trigger rounded-full px-3 py-1.5 text-sm text-zinc-200 transition hover:bg-zinc-800">
                      <FontAwesomeIcon
                        icon={faImage}
                        className="w-4"
                        style={{ color: "#00c33f" }}
                      />
                    </button>

                    <button
                      type="submit"
                      disabled={isSubmittingReply}
                      className="rounded-full bg-[#00b733] px-5 py-1.5 text-sm font-bold text-white transition hover:bg-[#00c33f] disabled:opacity-70">
                      {isSubmittingReply ? "Sending..." : "Reply"}
                    </button>
                  </div>

                  {replyImagePreviewUrl ? (
                    <div className="mt-3 border-t border-zinc-800 pt-3">
                      <div className="inline-flex max-w-full overflow-hidden rounded-xl border border-zinc-700">
                        <img
                          src={replyImagePreviewUrl}
                          alt="Reply image preview"
                          className="max-h-[220px] w-auto max-w-full object-contain"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setReplyImageFile(null);
                          if (replyImageInputRef.current) {
                            replyImageInputRef.current.value = "";
                          }
                        }}
                        className="ml-2 text-xs text-zinc-400 transition hover:text-zinc-200">
                        Clear image
                      </button>
                    </div>
                  ) : null}
                </form>
              </section>

              <section className="px-5 py-1">
                {thread.replies.length === 0 ? (
                  <p className="py-6 text-sm text-zinc-400">Belum ada reply.</p>
                ) : (
                  <div>
                    {thread.replies.map((comment) => (
                      <div
                        key={comment.id}
                        className="border-b border-zinc-800 py-4 last:border-b-0">
                        <div className="flex items-start gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#f5b5b5] via-[#f3e58a] to-[#8be5d3] text-xs font-bold text-zinc-900">
                            {getInitials(
                              comment.user.full_name || comment.user.username,
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 text-sm">
                              <p className="font-semibold text-zinc-200">
                                {comment.user.full_name ||
                                  comment.user.username}
                              </p>
                              <p className="text-zinc-500">
                                @{comment.user.username}
                              </p>
                              <p className="text-zinc-600">-</p>
                              <p className="text-zinc-500">
                                {formatThreadRelativeTime(comment.created_at)}
                              </p>
                            </div>

                            {comment.content ? (
                              <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-zinc-200">
                                {comment.content}
                              </p>
                            ) : null}

                            {comment.image ? (
                              <img
                                src={comment.image}
                                alt="reply"
                                className="mt-2 max-h-[340px] w-auto max-w-full rounded-xl border border-zinc-700 object-contain"
                              />
                            ) : null}

                            <div className="mt-3 flex items-center gap-5 text-sm text-zinc-500">
                              <span className="flex items-center gap-2">
                                <FontAwesomeIcon icon={faHeart} />
                                <span>0</span>
                              </span>
                              <span className="flex items-center gap-2">
                                <FontAwesomeIcon icon={faComment} />
                                <span>{comment.replies.length} Replies</span>
                              </span>
                            </div>

                            {comment.replies.length > 0 ? (
                              <div className="mt-3 space-y-3 border-l border-zinc-700 pl-3">
                                {comment.replies.map((reply) => (
                                  <div key={reply.id}>
                                    <p className="text-xs font-medium text-zinc-300">
                                      {reply.user.full_name ||
                                        reply.user.username}{" "}
                                      <span className="text-zinc-500">
                                        @{reply.user.username}
                                      </span>
                                    </p>
                                    {reply.content ? (
                                      <p className="mt-1 text-sm text-zinc-300">
                                        {reply.content}
                                      </p>
                                    ) : null}
                                    {reply.image ? (
                                      <img
                                        src={reply.image}
                                        alt="reply child"
                                        className="mt-2 max-h-[260px] w-auto max-w-full rounded-lg border border-zinc-700 object-contain"
                                      />
                                    ) : null}
                                  </div>
                                ))}
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          ) : null}
        </main>

        <aside className="hidden w-[350px] shrink-0 bg-[#111217] px-5 py-6 xl:block">
          <MyProfileCard
            displayName={displayName}
            profileHandle={profileHandle}
          />
          <SuggestedCard users={suggestedUsers} />
        </aside>
      </div>
    </div>
  );
};

export default ThreadDetail;
