import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../store";
import { getInitials } from "./utils";

const MyProfileSidebarCard = () => {
  const navigate = useNavigate();
  const authUser = useSelector((state: RootState) => state.auth.user);
  const profile = useSelector((state: RootState) => state.profile.data);

  const displayName = useMemo(() => {
    if (profile?.full_name || profile?.username) {
      return profile.full_name || profile.username;
    }
    if (authUser?.full_name || authUser?.username) {
      return authUser.full_name || authUser.username;
    }
    return "My Profile";
  }, [
    authUser?.full_name,
    authUser?.username,
    profile?.full_name,
    profile?.username,
  ]);

  const username = profile?.username ?? authUser?.username ?? "";
  const bio = profile?.bio ?? "picked over by the worms, and weird fishes";
  const following = profile?.following ?? 0;
  const followers = profile?.followers ?? 0;
  const profilePhoto =
    profile?.photo_profile ?? authUser?.photo_profile ?? null;
  const backgroundPhoto = profile?.background_photo ?? null;

  return (
    <button
      type="button"
      onClick={() => navigate("/profile")}
      className="w-full rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4 text-left transition hover:border-zinc-700">
      <h3 className="text-3xl font-bold">My Profile</h3>
      <div
        className="mt-3 h-20 rounded-xl bg-gradient-to-r from-[#c6dc8e] via-[#e8d88f] to-[#8de7d4] bg-cover bg-center"
        style={
          backgroundPhoto
            ? { backgroundImage: `url(${backgroundPhoto})` }
            : undefined
        }
      />
      <div className="-mt-7 flex items-end justify-between">
        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-4 border-zinc-900 bg-gradient-to-br from-[#ffd9a8] via-[#f4c8ff] to-[#9ad9ff] text-lg font-bold text-zinc-900">
          {profilePhoto ? (
            <img
              src={profilePhoto}
              alt={displayName}
              className="h-full w-full object-cover"
            />
          ) : (
            getInitials(displayName)
          )}
        </div>
      </div>

      <p className="mt-2 truncate text-3xl font-bold text-zinc-100">
        {displayName}
      </p>
      <p className="truncate text-sm text-zinc-500">@{username}</p>
      <p className="mt-2 line-clamp-2 text-sm text-zinc-300">{bio}</p>
      <p className="mt-3 text-sm text-zinc-400">
        <span className="font-semibold text-zinc-200">{following}</span>{" "}
        Following{" "}
        <span className="ml-2 font-semibold text-zinc-200">{followers}</span>{" "}
        Followers
      </p>
    </button>
  );
};

export default MyProfileSidebarCard;
