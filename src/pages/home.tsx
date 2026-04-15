import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/authSlice";
import type { RootState } from "../store";
import {
  LeftSidebar,
  MyProfileCard,
  SuggestedCard,
  getInitials,
} from "../components/home";
import { Box, Text } from "@chakra-ui/react";
import { ThreadList } from "../components/thread";
import { useHomeThreads } from "../presentation/home/useHomeThreads";
import { suggestedUsers } from "../presentation/home/constants";
import {
  faComment,
  faHeart,
  faImage,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { threadRepository } from "../data/thread/threadRepository";
import type { ThreadDetail as ThreadDetailEntity } from "../domain/thread/entities";
import { formatThreadRelativeTime } from "../domain/thread/useCases";

const Home = () => {
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [editingThreadId, setEditingThreadId] = useState<number | null>(null);
  const [editContent, setEditContent] = useState("");
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const detailReplyImageInputRef = useRef<HTMLInputElement | null>(null);
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const [openedThreadId, setOpenedThreadId] = useState<number | null>(null);
  const [openedThreadDetail, setOpenedThreadDetail] =
    useState<ThreadDetailEntity | null>(null);
  const [isLoadingThreadDetail, setIsLoadingThreadDetail] = useState(false);
  const [threadDetailError, setThreadDetailError] = useState("");
  const [detailReplyContent, setDetailReplyContent] = useState("");
  const [detailReplyImageFile, setDetailReplyImageFile] = useState<File | null>(
    null,
  );
  const [isSubmittingDetailReply, setIsSubmittingDetailReply] = useState(false);
  const [pendingDeleteThreadId, setPendingDeleteThreadId] = useState<
    number | null
  >(null);
  const [isDeletingThread, setIsDeletingThread] = useState(false);
  const {
    threads,
    likeStateByThreadId,
    content,
    setContent,
    imageFile,
    setImageFile,
    showImageInput,
    setShowImageInput,
    error,
    isLoading,
    isSubmitting,
    loadThreads,
    toggleThreadLike,
    createThread,
    deleteThread,
    editThread,
  } = useHomeThreads();

  const displayName = useMemo(() => {
    if (!user) return "Guest";
    return user.full_name || user.username;
  }, [user]);

  const profileHandle = useMemo(() => {
    if (!user) return "@guest";
    return `@${user.username}`;
  }, [user]);

  const imagePreviewUrl = useMemo(() => {
    if (imageFile) {
      return URL.createObjectURL(imageFile);
    }
    return null;
  }, [imageFile]);

  useEffect(() => {
    if (!imageFile || !imagePreviewUrl?.startsWith("blob:")) {
      return;
    }

    return () => {
      URL.revokeObjectURL(imagePreviewUrl);
    };
  }, [imageFile, imagePreviewUrl]);

  const detailReplyImagePreviewUrl = useMemo(() => {
    if (!detailReplyImageFile) {
      return null;
    }
    return URL.createObjectURL(detailReplyImageFile);
  }, [detailReplyImageFile]);

  useEffect(() => {
    if (!detailReplyImagePreviewUrl?.startsWith("blob:")) {
      return;
    }

    return () => {
      URL.revokeObjectURL(detailReplyImagePreviewUrl);
    };
  }, [detailReplyImagePreviewUrl]);

  useEffect(() => {
    void loadThreads();
  }, [loadThreads]);

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await createThread();
    if (success) {
      setIsCreatePostOpen(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDeleteThread = async (threadId: number) => {
    setPendingDeleteThreadId(threadId);
  };

  const handleCancelDeleteThread = () => {
    if (isDeletingThread) {
      return;
    }
    setPendingDeleteThreadId(null);
  };

  const handleConfirmDeleteThread = async () => {
    if (!pendingDeleteThreadId) {
      return;
    }

    try {
      setIsDeletingThread(true);
      await deleteThread(pendingDeleteThreadId);
      if (openedThreadId === pendingDeleteThreadId) {
        handleCloseThreadDetailPopup();
      }
      setPendingDeleteThreadId(null);
    } finally {
      setIsDeletingThread(false);
    }
  };

  const loadThreadDetailPopup = async (threadId: number) => {
    try {
      setIsLoadingThreadDetail(true);
      setThreadDetailError("");
      const detail = await threadRepository.getDetail(threadId);
      setOpenedThreadDetail(detail);
    } catch {
      setThreadDetailError("Gagal memuat detail thread.");
    } finally {
      setIsLoadingThreadDetail(false);
    }
  };

  const handleOpenThreadDetailPopup = (threadId: number) => {
    setOpenedThreadId(threadId);
    setDetailReplyContent("");
    setDetailReplyImageFile(null);
    if (detailReplyImageInputRef.current) {
      detailReplyImageInputRef.current.value = "";
    }
    void loadThreadDetailPopup(threadId);
  };

  const handleCloseThreadDetailPopup = () => {
    setOpenedThreadId(null);
    setOpenedThreadDetail(null);
    setThreadDetailError("");
    setDetailReplyContent("");
    setDetailReplyImageFile(null);
    if (detailReplyImageInputRef.current) {
      detailReplyImageInputRef.current.value = "";
    }
  };

  const handleSubmitDetailReply = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!openedThreadId) {
      return;
    }

    const trimmedContent = detailReplyContent.trim();
    if (!trimmedContent && !detailReplyImageFile) {
      setThreadDetailError("Reply tidak boleh kosong.");
      return;
    }

    try {
      setIsSubmittingDetailReply(true);
      setThreadDetailError("");
      await threadRepository.createComment(openedThreadId, {
        content: trimmedContent || null,
        image: null,
        imageFile: detailReplyImageFile,
      });
      setDetailReplyContent("");
      setDetailReplyImageFile(null);
      if (detailReplyImageInputRef.current) {
        detailReplyImageInputRef.current.value = "";
      }
      await Promise.all([loadThreadDetailPopup(openedThreadId), loadThreads()]);
    } catch {
      setThreadDetailError("Gagal mengirim reply.");
    } finally {
      setIsSubmittingDetailReply(false);
    }
  };

  const handleOpenEditThread = (threadId: number) => {
    const selectedThread = threads.find((thread) => thread.id === threadId);
    setEditContent(selectedThread?.content ?? "");
    setEditingThreadId(threadId);
  };

  const handleCloseEditThread = () => {
    setEditingThreadId(null);
    setEditContent("");
  };

  const handleSubmitEditThread = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!editingThreadId) {
      return;
    }

    try {
      setIsSubmittingEdit(true);
      const success = await editThread(editingThreadId, editContent);
      if (success) {
        handleCloseEditThread();
      }
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1014] text-[#f5f5f5]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1400px]">
        <LeftSidebar
          onLogout={() => dispatch(logout())}
          onCreatePost={() => setIsCreatePostOpen(true)}
        />

        <main className="min-w-0 flex-1 border-x border-zinc-800">
          <header className="border-b border-zinc-800 px-5 py-4 text-[30px] font-bold leading-none">
            Home
          </header>

          <section className="border-b border-zinc-800 px-5 py-4">
            <button
              type="button"
              onClick={() => setIsCreatePostOpen(true)}
              className="flex w-full items-center gap-3 text-left">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#f5b5b5] via-[#f3e58a] to-[#8be5d3] text-sm font-bold text-zinc-900">
                {getInitials(displayName)}
              </div>

              <div className="flex flex-1 items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/40 px-4 py-3 transition hover:border-zinc-700">
                <span className="text-lg text-zinc-500">
                  What are you thinking today?
                </span>
                <span className="rounded-full bg-[#00b733] px-4 py-1.5 text-sm font-bold text-white">
                  Post
                </span>
              </div>
            </button>
          </section>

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

          <section>
            <ThreadList
              threads={threads}
              likeStateByThreadId={likeStateByThreadId}
              isLoading={isLoading}
              currentUserId={user?.id}
              onToggleLike={toggleThreadLike}
              onOpenThread={handleOpenThreadDetailPopup}
              onEditThread={handleOpenEditThread}
              onDeleteThread={handleDeleteThread}
            />
          </section>
        </main>

        <aside className="sticky top-0 hidden h-screen w-[350px] shrink-0 self-start overflow-y-auto bg-[#111217] px-5 py-6 xl:block">
          <MyProfileCard
            displayName={displayName}
            profileHandle={profileHandle}
          />
          <SuggestedCard users={suggestedUsers} />

          <div className="mt-3 rounded-2xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-sm text-zinc-400">
            Developed by Adhytia Tri Putra
            <br />
            Powered by DU DumbWays Indonesia . #1Coding Bootcamp
          </div>
        </aside>
      </div>

      {isCreatePostOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-20"
          onClick={() => setIsCreatePostOpen(false)}>
          <div
            className="w-full max-w-[760px] rounded-2xl border border-zinc-800 bg-[#1b1b1f] shadow-2xl"
            onClick={(event) => event.stopPropagation()}>
            <form onSubmit={handleCreateThread}>
              <div className="flex items-center justify-end px-4 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCreatePostOpen(false)}
                  className="rounded-full p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200">
                  <FontAwesomeIcon icon={faXmark} />
                </button>
              </div>

              <div className="px-6 pb-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#f5b5b5] via-[#f3e58a] to-[#8be5d3] text-sm font-bold text-zinc-900">
                    {getInitials(displayName)}
                  </div>

                  <div className="flex-1">
                    <input
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="What is happening?!"
                      className="w-full border-none bg-transparent text-[34px] leading-tight text-zinc-200 placeholder:text-zinc-500 focus:outline-none"
                    />

                    {showImageInput ? (
                      <div className="mt-4 border-t border-zinc-800 pt-3">
                        {imagePreviewUrl ? (
                          <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/40">
                            <div className="flex justify-center p-3">
                              <div className="inline-flex h-[320px] max-w-full items-center justify-center overflow-hidden rounded-lg border border-zinc-700 bg-zinc-950/40 transition-colors">
                                <img
                                  src={imagePreviewUrl}
                                  alt="Preview gambar post"
                                  className="h-[320px] w-auto max-w-full object-contain"
                                />
                              </div>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-zinc-800 px-6 py-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    setImageFile(file);
                    setShowImageInput(Boolean(file));
                  }}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="image-upload-trigger rounded-full px-3 py-1.5 text-sm text-zinc-200 transition hover:bg-zinc-800">
                  <FontAwesomeIcon
                    icon={faImage}
                    className="w-4"
                    style={{ color: "#00c33f" }}
                  />
                </button>

                <div className="flex items-center gap-2">
                  {showImageInput ? (
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setShowImageInput(false);
                        if (fileInputRef.current) {
                          fileInputRef.current.value = "";
                        }
                      }}
                      className="rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-300 transition hover:bg-zinc-800">
                      Clear Image
                    </button>
                  ) : null}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-full bg-[#00b733] px-6 py-2 text-sm font-bold text-white transition hover:bg-[#00c33f] disabled:opacity-70">
                    {isSubmitting ? "Posting..." : "Post"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {openedThreadId ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-10"
          onClick={handleCloseThreadDetailPopup}>
          <div
            className="max-h-[90vh] w-full max-w-[820px] overflow-y-auto rounded-2xl border border-zinc-800 bg-[#15161b] shadow-2xl"
            onClick={(event) => event.stopPropagation()}>
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-800 bg-[#15161b] px-5 py-3">
              <h2 className="text-xl font-bold">Thread</h2>
              <button
                type="button"
                onClick={handleCloseThreadDetailPopup}
                className="rounded-full p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200">
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            {isLoadingThreadDetail ? (
              <Box px={5} py={6}>
                <Text color="gray.400">Memuat detail thread...</Text>
              </Box>
            ) : null}

            {threadDetailError ? (
              <Box
                borderBottom="1px solid"
                borderColor="red.900"
                bg="red.950"
                px={5}
                py={3}>
                <Text fontSize="sm" color="red.300">
                  {threadDetailError}
                </Text>
              </Box>
            ) : null}

            {!isLoadingThreadDetail && openedThreadDetail ? (
              <>
                <section className="border-b border-zinc-800 px-5 py-5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#f5b5b5] via-[#f3e58a] to-[#8be5d3] text-sm font-bold text-zinc-900">
                      {getInitials(
                        openedThreadDetail.author.full_name ||
                          openedThreadDetail.author.username,
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 text-sm">
                        <span className="font-semibold text-zinc-100">
                          {openedThreadDetail.author.full_name ||
                            openedThreadDetail.author.username}
                        </span>
                        <span className="text-zinc-500">
                          @{openedThreadDetail.author.username}
                        </span>
                        <span className="text-zinc-600">-</span>
                        <span className="text-zinc-500">
                          {formatThreadRelativeTime(
                            openedThreadDetail.created_at,
                          )}
                        </span>
                      </div>
                      {openedThreadDetail.content ? (
                        <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-zinc-200">
                          {openedThreadDetail.content}
                        </p>
                      ) : null}
                      {openedThreadDetail.image ? (
                        <img
                          src={openedThreadDetail.image}
                          alt="thread"
                          className="mt-3 max-h-[420px] w-auto max-w-full rounded-2xl border border-zinc-700 object-contain"
                        />
                      ) : null}
                      <div className="mt-4 flex items-center gap-5 text-sm text-zinc-400">
                        <button
                          type="button"
                          onClick={async () => {
                            await toggleThreadLike(openedThreadDetail.id);
                            await loadThreadDetailPopup(openedThreadDetail.id);
                          }}
                          className="flex items-center gap-2 transition hover:text-red-400">
                          <FontAwesomeIcon
                            icon={faHeart}
                            className={
                              (likeStateByThreadId[openedThreadDetail.id]
                                ?.liked ?? false)
                                ? "text-red-500"
                                : ""
                            }
                          />
                          <span>
                            {likeStateByThreadId[openedThreadDetail.id]
                              ?.count ?? openedThreadDetail._count.likes}
                          </span>
                        </button>
                        <span className="flex items-center gap-2">
                          <FontAwesomeIcon icon={faComment} />
                          <span>
                            {openedThreadDetail._count.replies} Replies
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="border-b border-zinc-800 px-5 py-3">
                  <form onSubmit={handleSubmitDetailReply}>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#f5b5b5] via-[#f3e58a] to-[#8be5d3] text-sm font-bold text-zinc-900">
                        {getInitials(displayName)}
                      </div>
                      <div className="flex-1">
                        <input
                          value={detailReplyContent}
                          onChange={(event) =>
                            setDetailReplyContent(event.target.value)
                          }
                          placeholder="Type your reply!"
                          className="w-full border-none bg-transparent text-lg text-zinc-200 placeholder:text-zinc-500 focus:outline-none"
                        />
                      </div>
                      <input
                        ref={detailReplyImageInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(event) => {
                          const file = event.target.files?.[0] ?? null;
                          setDetailReplyImageFile(file);
                        }}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          detailReplyImageInputRef.current?.click()
                        }
                        className="image-upload-trigger rounded-full px-3 py-1.5 text-sm text-zinc-200 transition hover:bg-zinc-800">
                        <FontAwesomeIcon
                          icon={faImage}
                          className="w-4"
                          style={{ color: "#00c33f" }}
                        />
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmittingDetailReply}
                        className="rounded-full bg-[#00b733] px-5 py-1.5 text-sm font-bold text-white transition hover:bg-[#00c33f] disabled:opacity-70">
                        {isSubmittingDetailReply ? "Sending..." : "Reply"}
                      </button>
                    </div>

                    {detailReplyImagePreviewUrl ? (
                      <div className="mt-3 border-t border-zinc-800 pt-3">
                        <div className="inline-flex max-w-full overflow-hidden rounded-xl border border-zinc-700">
                          <img
                            src={detailReplyImagePreviewUrl}
                            alt="Reply image preview"
                            className="max-h-[220px] w-auto max-w-full object-contain"
                          />
                        </div>
                      </div>
                    ) : null}
                  </form>
                </section>

                <section className="px-5 py-1">
                  {openedThreadDetail.replies.length === 0 ? (
                    <p className="py-6 text-sm text-zinc-400">
                      Belum ada reply.
                    </p>
                  ) : (
                    <div>
                      {openedThreadDetail.replies.map((comment) => (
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
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </>
            ) : null}
          </div>
        </div>
      ) : null}

      {editingThreadId ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-20"
          onClick={handleCloseEditThread}>
          <div
            className="w-full max-w-[760px] rounded-2xl border border-zinc-800 bg-[#1b1b1f] shadow-2xl"
            onClick={(event) => event.stopPropagation()}>
            <form onSubmit={handleSubmitEditThread}>
              <div className="flex items-center justify-end px-4 pt-3">
                <button
                  type="button"
                  onClick={handleCloseEditThread}
                  className="rounded-full p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200">
                  <FontAwesomeIcon icon={faXmark} />
                </button>
              </div>

              <div className="px-6 pb-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#f5b5b5] via-[#f3e58a] to-[#8be5d3] text-sm font-bold text-zinc-900">
                    {getInitials(displayName)}
                  </div>

                  <div className="flex-1">
                    <input
                      value={editContent}
                      onChange={(event) => setEditContent(event.target.value)}
                      placeholder="Edit your thread..."
                      className="w-full border-none bg-transparent text-[34px] leading-tight text-zinc-200 placeholder:text-zinc-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end border-t border-zinc-800 px-6 py-3">
                <button
                  type="submit"
                  disabled={isSubmittingEdit}
                  className="rounded-full bg-[#00b733] px-6 py-2 text-sm font-bold text-white transition hover:bg-[#00c33f] disabled:opacity-70">
                  {isSubmittingEdit ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {pendingDeleteThreadId ? (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-4"
          onClick={handleCancelDeleteThread}>
          <div
            className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#1b1b1f] p-5 shadow-2xl"
            onClick={(event) => event.stopPropagation()}>
            <h3 className="text-lg font-bold text-zinc-100">Hapus Thread?</h3>
            <p className="mt-2 text-sm text-zinc-400">
              Tindakan ini tidak bisa dibatalkan. Thread akan dihapus permanen.
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={isDeletingThread}
                onClick={handleCancelDeleteThread}
                className="rounded-full border border-zinc-700 px-4 py-1.5 text-sm text-zinc-200 transition hover:bg-zinc-800 disabled:opacity-60">
                Batal
              </button>
              <button
                type="button"
                disabled={isDeletingThread}
                onClick={() => void handleConfirmDeleteThread()}
                className="rounded-full bg-red-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:opacity-60">
                {isDeletingThread ? "Menghapus..." : "Hapus"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default Home;
