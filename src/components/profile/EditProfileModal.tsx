import type { ChangeEvent, RefObject } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCamera, faXmark } from "@fortawesome/free-solid-svg-icons";
import { getInitials } from "../home";

type EditProfileModalProps = {
  isOpen: boolean;
  onClose: () => void;
  fullNameInput: string;
  usernameInput: string;
  bioInput: string;
  photoProfileInput: string | null;
  backgroundPhotoInput: string | null;
  displayName: string;
  profilePhotoInputRef: RefObject<HTMLInputElement | null>;
  backgroundPhotoInputRef: RefObject<HTMLInputElement | null>;
  onChangeFullName: (value: string) => void;
  onChangeUsername: (value: string) => void;
  onChangeBio: (value: string) => void;
  onChangeProfilePhoto: (event: ChangeEvent<HTMLInputElement>) => void;
  onChangeBackgroundPhoto: (event: ChangeEvent<HTMLInputElement>) => void;
  onSave: () => void;
  isSaving: boolean;
  saveError: string;
};

const EditProfileModal = ({
  isOpen,
  onClose,
  fullNameInput,
  usernameInput,
  bioInput,
  photoProfileInput,
  backgroundPhotoInput,
  displayName,
  profilePhotoInputRef,
  backgroundPhotoInputRef,
  onChangeFullName,
  onChangeUsername,
  onChangeBio,
  onChangeProfilePhoto,
  onChangeBackgroundPhoto,
  onSave,
  isSaving,
  saveError,
}: EditProfileModalProps) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
      onClick={onClose}>
      <div
        className="w-full max-w-xl rounded-2xl border border-zinc-700 bg-[#171a21] p-5 text-[#f8fafc] shadow-2xl"
        onClick={(event) => event.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Edit Profile</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100">
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        <div className="space-y-3">
          <div className="overflow-hidden rounded-xl border border-zinc-700 bg-[#0f1117]">
            <div
              className="relative h-40 bg-gradient-to-r from-zinc-700 via-zinc-600 to-zinc-700 bg-cover bg-center"
              style={
                backgroundPhotoInput
                  ? { backgroundImage: `url(${backgroundPhotoInput})` }
                  : undefined
              }>
              <button
                type="button"
                onClick={() => backgroundPhotoInputRef.current?.click()}
                className="absolute inset-0 flex items-center justify-center bg-black/20 text-zinc-100 transition hover:bg-black/35">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-900/75">
                  <FontAwesomeIcon icon={faCamera} />
                </span>
              </button>
            </div>

            <div className="relative px-4 pb-4 pt-12">
              <div className="absolute -top-10 left-4">
                <div className="relative h-20 w-20 overflow-hidden rounded-full border-4 border-[#0f1117] bg-gradient-to-br from-[#ffd9a8] via-[#f4c8ff] to-[#9ad9ff]">
                  {photoProfileInput ? (
                    <img
                      src={photoProfileInput}
                      alt="Profile preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-lg font-bold text-zinc-900">
                      {getInitials(fullNameInput || displayName)}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => profilePhotoInputRef.current?.click()}
                    className="absolute inset-0 flex items-center justify-center bg-black/35 text-white opacity-0 transition hover:opacity-100">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-900/80">
                      <FontAwesomeIcon icon={faCamera} className="text-sm" />
                    </span>
                  </button>
                </div>
              </div>

              <div className="rounded-xl bg-zinc-900/60 px-3 py-2">
                <p className="text-sm font-semibold text-zinc-100">Edit your photo</p>
                <p className="text-xs text-zinc-400">
                  Sesuaikan foto profile dan background sesuai gaya kamu.
                </p>
              </div>
            </div>
          </div>

          <input
            ref={profilePhotoInputRef}
            type="file"
            accept="image/*"
            onChange={onChangeProfilePhoto}
            className="hidden"
          />
          <input
            ref={backgroundPhotoInputRef}
            type="file"
            accept="image/*"
            onChange={onChangeBackgroundPhoto}
            className="hidden"
          />

          <input
            value={fullNameInput}
            onChange={(event) => onChangeFullName(event.target.value)}
            placeholder="Full name"
            className="w-full rounded-xl border border-zinc-700 bg-[#0f1117] px-4 py-3 text-base text-zinc-100 focus:border-[#1d9bf0] focus:outline-none"
          />
          <input
            value={usernameInput}
            onChange={(event) => onChangeUsername(event.target.value)}
            placeholder="Username"
            className="w-full rounded-xl border border-zinc-700 bg-[#0f1117] px-4 py-3 text-base text-zinc-100 focus:border-[#1d9bf0] focus:outline-none"
          />
          <textarea
            value={bioInput}
            onChange={(event) => onChangeBio(event.target.value)}
            rows={3}
            placeholder="Bio"
            className="w-full resize-none rounded-xl border border-zinc-700 bg-[#0f1117] px-4 py-3 text-base text-zinc-100 focus:border-[#1d9bf0] focus:outline-none"
          />
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-zinc-600 px-4 py-1.5 text-base text-zinc-200 transition hover:bg-zinc-800">
            Cancel
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={isSaving}
            className="rounded-full bg-[#1d9bf0] px-5 py-1.5 text-base font-semibold text-white transition hover:bg-[#37a7f3] disabled:opacity-70">
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
        {saveError ? <p className="mt-2 text-sm text-red-400">{saveError}</p> : null}
      </div>
    </div>
  );
};

export default EditProfileModal;
