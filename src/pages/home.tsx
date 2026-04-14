import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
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
import { faImage, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

const Home = () => {
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [editingThreadId, setEditingThreadId] = useState<number | null>(null);
  const [editContent, setEditContent] = useState("");
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const {
    threads,
    commentsByThreadId,
    loadingCommentsByThreadId,
    submittingCommentByThreadId,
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
    loadComments,
    createCommentOrReply,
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
    await deleteThread(threadId);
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
                  What is happening?!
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
              commentsByThreadId={commentsByThreadId}
              loadingCommentsByThreadId={loadingCommentsByThreadId}
              submittingCommentByThreadId={submittingCommentByThreadId}
              likeStateByThreadId={likeStateByThreadId}
              isLoading={isLoading}
              currentUserId={user?.id}
              onLoadComments={loadComments}
              onCreateCommentOrReply={createCommentOrReply}
              onToggleLike={toggleThreadLike}
              onOpenThread={(threadId) => navigate(`/threads/${threadId}`)}
              onEditThread={handleOpenEditThread}
              onDeleteThread={handleDeleteThread}
            />
          </section>
        </main>

        <aside className="hidden w-[350px] shrink-0 bg-[#111217] px-5 py-6 xl:block">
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
                            <div className="border-b border-zinc-800 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
                              Image Preview
                            </div>
                            <div className="flex justify-center p-3">
                              <div className="inline-flex h-[320px] max-w-full items-center justify-center overflow-hidden rounded-lg border border-zinc-700 bg-zinc-950/40 transition-colors hover:border-zinc-500">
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
                    {isSubmitting ? "Posting..." : "Reply"}
                  </button>
                </div>
              </div>
            </form>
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
    </div>
  );
};

export default Home;
