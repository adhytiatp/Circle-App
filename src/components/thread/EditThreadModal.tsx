import type { FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { getInitials } from "../home";

type EditThreadModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
  isSubmitting: boolean;
  profilePhoto: string | null;
  displayName: string;
  content: string;
  onChangeContent: (value: string) => void;
};

const EditThreadModal = ({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting,
  profilePhoto,
  displayName,
  content,
  onChangeContent,
}: EditThreadModalProps) => {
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
                  placeholder="Edit your thread..."
                  className="w-full border-none bg-transparent text-[34px] leading-tight text-zinc-200 placeholder:text-zinc-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end border-t border-zinc-800 px-6 py-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-full bg-[#00b733] px-6 py-2 text-sm font-bold text-white transition hover:bg-[#00c33f] disabled:opacity-70">
              {isSubmitting ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditThreadModal;
