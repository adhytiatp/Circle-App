import type { FormEvent, RefObject } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faImage, faXmark } from "@fortawesome/free-solid-svg-icons";
import { getInitials } from "../home";

type CreateThreadModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
  profilePhoto: string | null;
  displayName: string;
  content: string;
  onChangeContent: (value: string) => void;
  imagePreviewUrl: string | null;
  showImageInput: boolean;
  isSubmitting: boolean;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onPickImage: (file: File | null) => void;
  onToggleImageInput: (show: boolean) => void;
};

const CreateThreadModal = ({
  isOpen,
  onClose,
  onSubmit,
  profilePhoto,
  displayName,
  content,
  onChangeContent,
  imagePreviewUrl,
  showImageInput,
  isSubmitting,
  fileInputRef,
  onPickImage,
  onToggleImageInput,
}: CreateThreadModalProps) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-20"
      onClick={onClose}>
      <div
        className="w-full max-w-[760px] rounded-2xl border border-zinc-800 bg-[#1b1b1f] shadow-2xl"
        onClick={(event) => event.stopPropagation()}>
        <form onSubmit={onSubmit}>
          <div className="flex items-center justify-end px-4 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200">
              <FontAwesomeIcon icon={faXmark} />
            </button>
          </div>

          <div className="px-6 pb-5">
            <div className="flex items-start gap-3">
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

              <div className="flex-1">
                <input
                  value={content}
                  onChange={(event) => onChangeContent(event.target.value)}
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
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null;
                onPickImage(file);
                onToggleImageInput(Boolean(file));
              }}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="image-upload-trigger rounded-full px-3 py-1.5 text-sm text-zinc-200 transition hover:bg-zinc-800">
              <FontAwesomeIcon icon={faImage} className="w-4" style={{ color: "#00c33f" }} />
            </button>

            <div className="flex items-center gap-2">
              {showImageInput ? (
                <button
                  type="button"
                  onClick={() => {
                    onPickImage(null);
                    onToggleImageInput(false);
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
  );
};

export default CreateThreadModal;
