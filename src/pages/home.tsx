import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/authSlice";
import { clearProfile } from "../store/profileSlice";
import type { RootState } from "../store";
import {
  LeftSidebar,
  RightSidebar,
  getInitials,
} from "../components/home";
import { Box, Text } from "@chakra-ui/react";
import {
  CreateThreadModal,
  DeleteThreadConfirmModal,
  EditThreadModal,
  ThreadDetailPopup,
  ThreadList,
} from "../components/thread";
import { useHomeThreads } from "../presentation/home/useHomeThreads";
import { useSuggestedUsers } from "../presentation/home/useSuggestedUsers";
import { threadRepository } from "../data/thread/threadRepository";
import type { ThreadDetail as ThreadDetailEntity } from "../domain/thread/entities";

const Home = () => {
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [editingThreadId, setEditingThreadId] = useState<number | null>(null);
  const [editContent, setEditContent] = useState("");
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const detailReplyImageInputRef = useRef<HTMLInputElement | null>(null);
  const dispatch = useDispatch();
  const authUser = useSelector((state: RootState) => state.auth.user);
  const profile = useSelector((state: RootState) => state.profile.data);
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
  const {
    suggestedUsers,
    isLoadingSuggestedUsers,
    suggestedUsersError,
    updatingSuggestedUserId,
    toggleFollowSuggestedUser,
  } = useSuggestedUsers();

  const displayName = useMemo(() => {
    if (!profile) return "Guest";
    return profile.full_name || profile.username;
  }, [profile]);
  const profilePhoto = profile?.photo_profile ?? null;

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

  const handleUpdateDetailReply = async (
    threadId: number,
    replyId: number,
    content: string,
  ) => {
    try {
      setThreadDetailError("");
      await threadRepository.updateComment(threadId, replyId, {
        content: content.trim() || null,
      });
      await Promise.all([loadThreadDetailPopup(threadId), loadThreads()]);
    } catch {
      setThreadDetailError("Gagal mengubah reply.");
      throw new Error("Failed to update reply");
    }
  };

  const handleDeleteDetailReply = async (threadId: number, replyId: number) => {
    try {
      setThreadDetailError("");
      await threadRepository.deleteComment(threadId, replyId);
      await Promise.all([loadThreadDetailPopup(threadId), loadThreads()]);
    } catch {
      setThreadDetailError("Gagal menghapus reply.");
      throw new Error("Failed to delete reply");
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
          onLogout={() => {
            dispatch(logout());
            dispatch(clearProfile());
          }}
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
                {profilePhoto ? (
                  <img
                    src={profilePhoto}
                    alt={displayName}
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  getInitials(displayName)
                )}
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
              currentUserId={authUser?.id}
              currentUserPhotoProfile={profilePhoto}
              onToggleLike={toggleThreadLike}
              onOpenThread={handleOpenThreadDetailPopup}
              onEditThread={handleOpenEditThread}
              onDeleteThread={handleDeleteThread}
            />
          </section>
        </main>

        <RightSidebar
          users={suggestedUsers}
          isLoading={isLoadingSuggestedUsers}
          error={suggestedUsersError}
          updatingUserId={updatingSuggestedUserId}
          onToggleFollow={toggleFollowSuggestedUser}
        />
      </div>

      <CreateThreadModal
        isOpen={isCreatePostOpen}
        onClose={() => setIsCreatePostOpen(false)}
        onSubmit={handleCreateThread}
        profilePhoto={profilePhoto}
        displayName={displayName}
        content={content}
        onChangeContent={setContent}
        imagePreviewUrl={imagePreviewUrl}
        showImageInput={showImageInput}
        isSubmitting={isSubmitting}
        fileInputRef={fileInputRef}
        onPickImage={setImageFile}
        onToggleImageInput={setShowImageInput}
      />

      <ThreadDetailPopup
        isOpen={Boolean(openedThreadId)}
        isLoading={isLoadingThreadDetail}
        error={threadDetailError}
        threadDetail={openedThreadDetail}
        onClose={handleCloseThreadDetailPopup}
        onToggleLike={async (threadId) => {
          await toggleThreadLike(threadId);
          await loadThreadDetailPopup(threadId);
        }}
        likeStateByThreadId={likeStateByThreadId}
        authUserId={authUser?.id}
        profilePhoto={profilePhoto}
        displayName={displayName}
        replyContent={detailReplyContent}
        onReplyContentChange={setDetailReplyContent}
        replyImagePreviewUrl={detailReplyImagePreviewUrl}
        onReplyImageFileChange={setDetailReplyImageFile}
        replyImageInputRef={detailReplyImageInputRef}
        onOpenReplyImagePicker={() => detailReplyImageInputRef.current?.click()}
        onClearReplyImage={() => {
          setDetailReplyImageFile(null);
          if (detailReplyImageInputRef.current) {
            detailReplyImageInputRef.current.value = "";
          }
        }}
        onSubmitReply={handleSubmitDetailReply}
        isSubmittingReply={isSubmittingDetailReply}
        onUpdateReply={handleUpdateDetailReply}
        onDeleteReply={handleDeleteDetailReply}
      />

      <EditThreadModal
        isOpen={Boolean(editingThreadId)}
        onClose={handleCloseEditThread}
        onSubmit={handleSubmitEditThread}
        isSubmitting={isSubmittingEdit}
        profilePhoto={profilePhoto}
        displayName={displayName}
        content={editContent}
        onChangeContent={setEditContent}
      />

      <DeleteThreadConfirmModal
        isOpen={Boolean(pendingDeleteThreadId)}
        isDeleting={isDeletingThread}
        onCancel={handleCancelDeleteThread}
        onConfirm={() => {
          void handleConfirmDeleteThread();
        }}
      />
    </div>
  );
};

export default Home;
