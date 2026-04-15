import { useMemo, useState } from "react";
import { getInitials } from "./utils";

type ProfileUpdatePayload = {
  full_name?: string | null;
  username?: string;
  bio?: string | null;
};

type MyProfileCardProps = {
  displayName: string;
  profileHandle: string;
  bio: string;
  following: number;
  followers: number;
  onUpdateProfile: (payload: ProfileUpdatePayload) => void;
};

const MyProfileCard = ({
  displayName,
  profileHandle,
  bio,
  following,
  followers,
  onUpdateProfile,
}: MyProfileCardProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [fullNameInput, setFullNameInput] = useState(displayName);
  const [usernameInput, setUsernameInput] = useState(profileHandle.replace("@", ""));
  const [bioInput, setBioInput] = useState(bio);

  const canSave = useMemo(
    () => usernameInput.trim().length > 0,
    [usernameInput],
  );

  const handleStartEdit = () => {
    setFullNameInput(displayName);
    setUsernameInput(profileHandle.replace("@", ""));
    setBioInput(bio);
    setIsEditing(true);
  };

  const handleSave = () => {
    const normalizedUsername = usernameInput.trim().replace(/^@+/, "");
    if (!normalizedUsername) {
      return;
    }

    onUpdateProfile({
      full_name: fullNameInput.trim() || null,
      username: normalizedUsername,
      bio: bioInput.trim() || null,
    });
    setIsEditing(false);
  };

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
      <h3 className="text-2xl font-bold">My Profile</h3>
      <div className="mt-4 h-20 rounded-xl bg-gradient-to-r from-[#c6dc8e] via-[#e8d88f] to-[#8de7d4]" />
      <div className="-mt-7 flex items-end justify-between">
        <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-zinc-900 bg-gradient-to-br from-[#ffd9a8] via-[#f4c8ff] to-[#9ad9ff] text-lg font-bold text-zinc-900">
          {getInitials(displayName)}
        </div>

        {isEditing ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="rounded-full border border-zinc-600 px-3 py-1 text-xs">
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={!canSave}
              className="rounded-full bg-[#00b733] px-3 py-1 text-xs font-semibold text-white disabled:opacity-70">
              Save
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleStartEdit}
            className="rounded-full border border-zinc-600 px-4 py-1 text-sm">
            Edit Profile
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="mt-3 space-y-2 text-sm">
          <input
            value={fullNameInput}
            onChange={(event) => setFullNameInput(event.target.value)}
            placeholder="Full name"
            className="w-full rounded-lg border border-zinc-700 bg-[#0f1014] px-3 py-2 text-zinc-200 focus:border-[#00c33f] focus:outline-none"
          />
          <input
            value={usernameInput}
            onChange={(event) => setUsernameInput(event.target.value)}
            placeholder="Username"
            className="w-full rounded-lg border border-zinc-700 bg-[#0f1014] px-3 py-2 text-zinc-200 focus:border-[#00c33f] focus:outline-none"
          />
          <textarea
            value={bioInput}
            onChange={(event) => setBioInput(event.target.value)}
            placeholder="Bio"
            rows={2}
            className="w-full resize-none rounded-lg border border-zinc-700 bg-[#0f1014] px-3 py-2 text-zinc-200 focus:border-[#00c33f] focus:outline-none"
          />
        </div>
      ) : (
        <>
          <p className="mt-3 text-3xl font-bold">{displayName}</p>
          <p className="text-zinc-500">{profileHandle}</p>
          <p className="mt-2 text-zinc-300">{bio}</p>
        </>
      )}

      <p className="mt-3 text-zinc-400">
        {following} Following {followers} Followers
      </p>
    </div>
  );
};

export default MyProfileCard;
