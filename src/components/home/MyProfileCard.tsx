import { useMemo } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { RootState } from "../../store";
import { getInitials } from "./utils";

const MyProfileCard = () => {
  const navigate = useNavigate();
  const profile = useSelector((state: RootState) => state.profile.data);

  const displayName = useMemo(() => {
    if (!profile) return "Guest";
    return profile.full_name || profile.username;
  }, [profile]);

  const profileHandle = useMemo(() => {
    if (!profile) return "@guest";
    return `@${profile.username}`;
  }, [profile]);

  const bio =
    profile?.bio?.trim() || "picked over by the worms, and weird fishes";
  const following = profile?.following ?? 0;
  const followers = profile?.followers ?? 0;
  const photoProfile = profile?.photo_profile ?? null;
  const backgroundPhoto = profile?.background_photo ?? null;

  return (
    <button
      type="button"
      onClick={() => navigate("/profile")}
      className="w-full rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4 text-left transition hover:border-zinc-700 hover:bg-zinc-900">
      <h3 className="text-3xl font-bold">My Profile</h3>
      <div
        className="mt-4 h-20 rounded-xl bg-gradient-to-r from-[#c6dc8e] via-[#e8d88f] to-[#8de7d4] bg-cover bg-center"
        style={
          backgroundPhoto
            ? { backgroundImage: `url(${backgroundPhoto})` }
            : undefined
        }
      />
      <div className="-mt-7 flex items-end justify-between">
        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-4 border-zinc-900 bg-gradient-to-br from-[#ffd9a8] via-[#f4c8ff] to-[#9ad9ff] text-lg font-bold text-zinc-900">
          {photoProfile ? (
            <img
              src={photoProfile}
              alt={displayName}
              className="h-full w-full object-cover"
            />
          ) : (
            getInitials(displayName)
          )}
        </div>
      </div>

      <p className="mt-3 text-2xl font-bold leading-tight">{displayName}</p>
      <p className="text-zinc-500">{profileHandle}</p>
      <p className="mt-2 line-clamp-2 text-zinc-300">{bio}</p>

      <p className="mt-3 text-zinc-400">
        {following} Following {followers} Followers
      </p>
    </button>
  );
};

export default MyProfileCard;
