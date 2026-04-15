import type { FormEvent, RefObject } from "react";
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
  onSubmitReply: (event: FormEvent) => void;
  isSubmittingReply: boolean;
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
  onSubmitReply,
  isSubmittingReply,
}: ThreadDetailPopupProps) => {
  if (!isOpen) {
    return null;
  }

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
  );
};

export default ThreadDetailPopup;
