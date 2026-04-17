import { useState, type FormEvent, type RefObject } from "react";
import { Box, Text } from "@chakra-ui/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faComment,
  faHeart,
  faImage,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import type { ThreadDetail } from "../../domain/thread/entities";
import { formatThreadRelativeTime } from "../../domain/thread/useCases";
import { getInitials } from "../home";

type ThreadLikeState = {
  liked: boolean;
  count: number;
};

type ThreadDetailPopupProps = {
  isOpen: boolean;
  isLoading: boolean;
  error: string;
  threadDetail: ThreadDetail | null;
  onClose: () => void;
  onToggleLike: (threadId: number) => Promise<void> | void;
  likeStateByThreadId: Record<number, ThreadLikeState>;
  authUserId?: number;
  profilePhoto: string | null;
  displayName: string;
  replyContent: string;
  onReplyContentChange: (value: string) => void;
  replyImagePreviewUrl: string | null;
  onReplyImageFileChange: (file: File | null) => void;
  replyImageInputRef: RefObject<HTMLInputElement | null>;
  onOpenReplyImagePicker: () => void;
  onClearReplyImage: () => void;
  onSubmitReply: (event: FormEvent) => void;
  isSubmittingReply: boolean;
  onUpdateReply: (threadId: number, replyId: number, content: string) => Promise<void>;
  onDeleteReply: (threadId: number, replyId: number) => Promise<void>;
};

const ThreadDetailPopup = ({
  isOpen,
  isLoading,
  error,
  threadDetail,
  onClose,
  onToggleLike,
  likeStateByThreadId,
  authUserId,
  profilePhoto,
  displayName,
  replyContent,
  onReplyContentChange,
  replyImagePreviewUrl,
  onReplyImageFileChange,
  replyImageInputRef,
  onOpenReplyImagePicker,
  onClearReplyImage,
  onSubmitReply,
  isSubmittingReply,
  onUpdateReply,
  onDeleteReply,
}: ThreadDetailPopupProps) => {
  const [editingReplyId, setEditingReplyId] = useState<number | null>(null);
  const [editingReplyContent, setEditingReplyContent] = useState("");
  const [updatingReplyId, setUpdatingReplyId] = useState<number | null>(null);
  const [deletingReplyId, setDeletingReplyId] = useState<number | null>(null);
  const [openedReplyMenuId, setOpenedReplyMenuId] = useState<number | null>(null);

  if (!isOpen) {
    return null;
  }

  const handleStartEditReply = (replyId: number, currentContent: string | null) => {
    setOpenedReplyMenuId(null);
    setEditingReplyId(replyId);
    setEditingReplyContent(currentContent ?? "");
  };

  const handleCancelEditReply = () => {
    setEditingReplyId(null);
    setEditingReplyContent("");
  };

  const handleSaveEditReply = async (threadId: number, replyId: number) => {
    try {
      setUpdatingReplyId(replyId);
      await onUpdateReply(threadId, replyId, editingReplyContent);
      handleCancelEditReply();
    } catch {
      // Error is handled in parent via thread detail error state.
    } finally {
      setUpdatingReplyId(null);
    }
  };

  const handleDeleteReply = async (threadId: number, replyId: number) => {
    const confirmed = window.confirm("Hapus reply ini?");
    if (!confirmed) {
      return;
    }

    try {
      setOpenedReplyMenuId(null);
      setDeletingReplyId(replyId);
      await onDeleteReply(threadId, replyId);
      if (editingReplyId === replyId) {
        handleCancelEditReply();
      }
    } catch {
      // Error is handled in parent via thread detail error state.
    } finally {
      setDeletingReplyId(null);
    }
  };

  const renderReplyActionMenu = (
    threadId: number,
    replyId: number,
    content: string | null,
  ) => (
    <div className="relative ml-auto">
      <button
        type="button"
        onClick={() =>
          setOpenedReplyMenuId((prev) => (prev === replyId ? null : replyId))
        }
        className="rounded-full px-2 py-0.5 text-sm text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200">
        ...
      </button>

      {openedReplyMenuId === replyId ? (
        <div className="absolute right-0 top-7 z-20 min-w-[120px] overflow-hidden rounded-lg border border-zinc-700 bg-[#20232b] shadow-xl">
          <button
            type="button"
            onClick={() => handleStartEditReply(replyId, content)}
            className="block w-full px-3 py-2 text-left text-xs text-zinc-100 transition hover:bg-zinc-700">
            Edit
          </button>
          <button
            type="button"
            disabled={deletingReplyId === replyId}
            onClick={() => void handleDeleteReply(threadId, replyId)}
            className="block w-full border-t border-zinc-700 px-3 py-2 text-left text-xs text-red-400 transition hover:bg-zinc-700 disabled:opacity-70">
            {deletingReplyId === replyId ? "Deleting..." : "Delete"}
          </button>
        </div>
      ) : null}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-10"
      onClick={onClose}>
      <div
        className="max-h-[90vh] w-full max-w-[820px] overflow-y-auto rounded-2xl border border-zinc-800 bg-[#15161b] shadow-2xl"
        onClick={(event) => event.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-800 bg-[#15161b] px-5 py-3">
          <h2 className="text-xl font-bold">Thread</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200">
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        {isLoading ? (
          <Box px={5} py={6}>
            <Text color="gray.400">Memuat detail thread...</Text>
          </Box>
        ) : null}

        {error ? (
          <Box borderBottom="1px solid" borderColor="red.900" bg="red.950" px={5} py={3}>
            <Text fontSize="sm" color="red.300">
              {error}
            </Text>
          </Box>
        ) : null}

        {!isLoading && threadDetail ? (
          <>
            <section className="border-b border-zinc-800 px-5 py-5">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#f5b5b5] via-[#f3e58a] to-[#8be5d3] text-sm font-bold text-zinc-900">
                  {threadDetail.author.photo_profile ||
                  (threadDetail.author.id === authUserId && profilePhoto) ? (
                    <img
                      src={
                        threadDetail.author.photo_profile ||
                        (threadDetail.author.id === authUserId ? profilePhoto : null) ||
                        ""
                      }
                      alt={threadDetail.author.full_name || threadDetail.author.username}
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    getInitials(
                      threadDetail.author.full_name || threadDetail.author.username,
                    )
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 text-sm">
                    <span className="font-semibold text-zinc-100">
                      {threadDetail.author.full_name || threadDetail.author.username}
                    </span>
                    <span className="text-zinc-500">@{threadDetail.author.username}</span>
                    <span className="text-zinc-600">-</span>
                    <span className="text-zinc-500">
                      {formatThreadRelativeTime(threadDetail.created_at)}
                    </span>
                  </div>
                  {threadDetail.content ? (
                    <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-zinc-200">
                      {threadDetail.content}
                    </p>
                  ) : null}
                  {threadDetail.image ? (
                    <img
                      src={threadDetail.image}
                      alt="thread"
                      className="mt-3 max-h-[420px] w-auto max-w-full rounded-2xl border border-zinc-700 object-contain"
                    />
                  ) : null}
                  <div className="mt-4 flex items-center gap-5 text-sm text-zinc-400">
                    <button
                      type="button"
                      onClick={() => void onToggleLike(threadDetail.id)}
                      className="flex items-center gap-2 transition hover:text-red-400">
                      <FontAwesomeIcon
                        icon={faHeart}
                        className={
                          (likeStateByThreadId[threadDetail.id]?.liked ?? false)
                            ? "text-red-500"
                            : ""
                        }
                      />
                      <span>
                        {likeStateByThreadId[threadDetail.id]?.count ??
                          threadDetail._count.likes}
                      </span>
                    </button>
                    <span className="flex items-center gap-2">
                      <FontAwesomeIcon icon={faComment} />
                      <span>{threadDetail._count.replies} Replies</span>
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section className="border-b border-zinc-800 px-5 py-3">
              <form onSubmit={onSubmitReply}>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#f5b5b5] via-[#f3e58a] to-[#8be5d3] text-sm font-bold text-zinc-900">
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
                  <div className="flex-1">
                    <input
                      value={replyContent}
                      onChange={(event) => onReplyContentChange(event.target.value)}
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
                      onReplyImageFileChange(file);
                    }}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={onOpenReplyImagePicker}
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
                      onClick={onClearReplyImage}
                      className="ml-2 text-xs text-zinc-400 transition hover:text-zinc-200">
                      Cancel image
                    </button>
                  </div>
                ) : null}
              </form>
            </section>

            <section className="px-5 py-1">
              {threadDetail.replies.length === 0 ? (
                <p className="py-6 text-sm text-zinc-400">Belum ada reply.</p>
              ) : (
                <div>
                  {threadDetail.replies.map((comment) => (
                    <div
                      key={comment.id}
                      className="border-b border-zinc-800 py-4 last:border-b-0">
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#f5b5b5] via-[#f3e58a] to-[#8be5d3] text-xs font-bold text-zinc-900">
                          {comment.user.photo_profile ||
                          (comment.user.id === authUserId && profilePhoto) ? (
                            <img
                              src={
                                comment.user.photo_profile ||
                                (comment.user.id === authUserId ? profilePhoto : null) ||
                                ""
                              }
                              alt={comment.user.full_name || comment.user.username}
                              className="h-full w-full rounded-full object-cover"
                            />
                          ) : (
                            getInitials(comment.user.full_name || comment.user.username)
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 text-sm">
                            <p className="font-semibold text-zinc-200">
                              {comment.user.full_name || comment.user.username}
                            </p>
                            <p className="text-zinc-500">@{comment.user.username}</p>
                            <p className="text-zinc-600">-</p>
                            <p className="text-zinc-500">
                              {formatThreadRelativeTime(comment.created_at)}
                            </p>
                            {comment.user.id === authUserId ? (
                              editingReplyId === comment.id
                                ? null
                                : renderReplyActionMenu(
                                    threadDetail.id,
                                    comment.id,
                                    comment.content,
                                  )
                            ) : null}
                          </div>
                          {editingReplyId === comment.id ? (
                            <div className="mt-2">
                              <textarea
                                value={editingReplyContent}
                                onChange={(event) => setEditingReplyContent(event.target.value)}
                                rows={3}
                                className="w-full resize-y rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 focus:border-zinc-500 focus:outline-none"
                              />
                              <div className="mt-2 flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={handleCancelEditReply}
                                  className="rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-300 transition hover:bg-zinc-800">
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  disabled={updatingReplyId === comment.id}
                                  onClick={() =>
                                    void handleSaveEditReply(threadDetail.id, comment.id)
                                  }
                                  className="rounded-full bg-[#00b733] px-3 py-1 text-xs font-semibold text-white transition hover:bg-[#00c33f] disabled:opacity-70">
                                  {updatingReplyId === comment.id ? "Saving..." : "Save"}
                                </button>
                              </div>
                            </div>
                          ) : comment.content ? (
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

                          {comment.replies.length > 0 ? (
                            <div className="mt-3 space-y-3 border-l border-zinc-700 pl-3">
                              {comment.replies.map((reply) => (
                                <div key={reply.id}>
                                  <div className="flex flex-wrap items-center gap-x-2 text-sm">
                                    <p className="font-semibold text-zinc-200">
                                      {reply.user.full_name || reply.user.username}
                                    </p>
                                    <p className="text-zinc-500">@{reply.user.username}</p>
                                    <p className="text-zinc-600">-</p>
                                    <p className="text-zinc-500">
                                      {formatThreadRelativeTime(reply.created_at)}
                                    </p>
                                    {reply.user.id === authUserId ? (
                                      editingReplyId === reply.id
                                        ? null
                                        : renderReplyActionMenu(
                                            threadDetail.id,
                                            reply.id,
                                            reply.content,
                                          )
                                    ) : null}
                                  </div>

                                  {editingReplyId === reply.id ? (
                                    <div className="mt-2">
                                      <textarea
                                        value={editingReplyContent}
                                        onChange={(event) =>
                                          setEditingReplyContent(event.target.value)
                                        }
                                        rows={3}
                                        className="w-full resize-y rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 focus:border-zinc-500 focus:outline-none"
                                      />
                                      <div className="mt-2 flex items-center gap-2">
                                        <button
                                          type="button"
                                          onClick={handleCancelEditReply}
                                          className="rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-300 transition hover:bg-zinc-800">
                                          Cancel
                                        </button>
                                        <button
                                          type="button"
                                          disabled={updatingReplyId === reply.id}
                                          onClick={() =>
                                            void handleSaveEditReply(
                                              threadDetail.id,
                                              reply.id,
                                            )
                                          }
                                          className="rounded-full bg-[#00b733] px-3 py-1 text-xs font-semibold text-white transition hover:bg-[#00c33f] disabled:opacity-70">
                                          {updatingReplyId === reply.id ? "Saving..." : "Save"}
                                        </button>
                                      </div>
                                    </div>
                                  ) : reply.content ? (
                                    <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-zinc-200">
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
      </div>
    </div>
  );
};

export default ThreadDetailPopup;
