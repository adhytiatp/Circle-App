import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCalendarDays } from "@fortawesome/free-solid-svg-icons";
import { getInitials } from "../home";

type ProfileOverviewSectionProps = {
  displayName: string;
  profileHandle: string;
  profileBio: string;
  profilePhoto: string | null;
  backgroundPhoto: string | null;
  joinedLabel: string;
  followingCount: number;
  followersCount: number;
  isOwnProfile: boolean;
  isFollowingViewedUser: boolean;
  isUpdatingFollowStatus: boolean;
  followFetchError: string;
  profileFetchError: string;
  onEditProfile: () => void;
  onToggleFollow: () => void;
  onOpenFollowing: () => void;
  onOpenFollowers: () => void;
};

const ProfileOverviewSection = ({
  displayName,
  profileHandle,
  profileBio,
  profilePhoto,
  backgroundPhoto,
  joinedLabel,
  followingCount,
  followersCount,
  isOwnProfile,
  isFollowingViewedUser,
  isUpdatingFollowStatus,
  followFetchError,
  profileFetchError,
  onEditProfile,
  onToggleFollow,
  onOpenFollowing,
  onOpenFollowers,
}: ProfileOverviewSectionProps) => {
  return (
    <section>
      <div
        className="h-[160px] bg-gradient-to-r from-zinc-700 via-zinc-600 to-zinc-700 bg-cover bg-center"
        style={backgroundPhoto ? { backgroundImage: `url(${backgroundPhoto})` } : undefined}
      />
      <div className="relative px-4 pb-4">
        <div className="absolute -top-[46px] left-4 flex h-[92px] w-[92px] items-center justify-center rounded-full border-4 border-[#0f1014] bg-gradient-to-br from-[#ffd9a8] via-[#f4c8ff] to-[#9ad9ff] text-lg font-bold text-zinc-900">
          {profilePhoto ? (
            <img src={profilePhoto} alt="Profile" className="h-full w-full rounded-full object-cover" />
          ) : (
            getInitials(displayName)
          )}
        </div>

        <div className="flex justify-end pt-4">
          {isOwnProfile ? (
            <button
              type="button"
              onClick={onEditProfile}
              className="rounded-full border border-zinc-700 bg-[#0f1014] px-4 py-1.5 text-xs font-semibold text-zinc-100 transition hover:bg-zinc-800">
              Edit profile
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleFollow}
              disabled={isUpdatingFollowStatus}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition disabled:opacity-70 ${
                isFollowingViewedUser
                  ? "border-zinc-600 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
                  : "border-zinc-200 bg-zinc-100 text-zinc-900 hover:bg-white"
              }`}>
              {isUpdatingFollowStatus
                ? "Updating..."
                : isFollowingViewedUser
                  ? "Following"
                  : "Follow"}
            </button>
          )}
        </div>

        <div className="mt-7">
          <h1 className="text-3xl font-bold leading-none text-zinc-100">{displayName}</h1>
          <p className="mt-1 text-lg text-zinc-400">{profileHandle}</p>
          <p className="mt-3 text-base text-zinc-200">{profileBio}</p>

          <div className="mt-3 flex items-center gap-2 text-sm text-zinc-400">
            <FontAwesomeIcon icon={faCalendarDays} />
            <span>{joinedLabel}</span>
          </div>

          <div className="mt-3 flex items-center gap-5 text-base">
            <button type="button" onClick={onOpenFollowing}>
              <span className="font-bold text-zinc-100">{followingCount}</span>{" "}
              <span className="text-zinc-400">Following</span>
            </button>
            <button type="button" onClick={onOpenFollowers}>
              <span className="font-bold text-zinc-100">{followersCount}</span>{" "}
              <span className="text-zinc-400">Follower</span>
            </button>
          </div>
          {followFetchError ? <p className="mt-2 text-xs text-red-400">{followFetchError}</p> : null}
          {profileFetchError ? <p className="mt-2 text-xs text-red-400">{profileFetchError}</p> : null}
        </div>
      </div>
    </section>
  );
};

export default ProfileOverviewSection;
