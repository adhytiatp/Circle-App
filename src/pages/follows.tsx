import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { LeftSidebar, RightSidebar, getInitials } from "../components/home";
import { logout } from "../store/authSlice";
import { clearProfile } from "../store/profileSlice";
import type { RootState } from "../store";
import { followRepository, type FollowType, type FollowUser } from "../data/profile/followRepository";
import { profileRepository } from "../data/profile/profileRepository";
import { useSuggestedUsers } from "../presentation/home/useSuggestedUsers";

type TargetProfile = {
  id: number;
  username: string;
  full_name: string | null;
  photo_profile: string | null;
};

const FollowsPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { username: usernameParam } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const authUser = useSelector((state: RootState) => state.auth.user);
  const myProfile = useSelector((state: RootState) => state.profile.data);

  const [targetProfile, setTargetProfile] = useState<TargetProfile | null>(null);
  const [follows, setFollows] = useState<FollowUser[]>([]);
  const [myFollowingIds, setMyFollowingIds] = useState<Set<number>>(new Set());
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoadingUserId, setActionLoadingUserId] = useState<number | null>(
    null,
  );
  const {
    suggestedUsers,
    isLoadingSuggestedUsers,
    suggestedUsersError,
    updatingSuggestedUserId,
    toggleFollowSuggestedUser,
  } = useSuggestedUsers();

  const selectedType: FollowType =
    searchParams.get("type") === "following" ? "following" : "followers";
  const isOwnTargetProfile = targetProfile?.id === authUser?.id;

  const loadMyFollowing = useCallback(async () => {
    if (!authUser?.id) {
      return;
    }

    const result = await followRepository.getUserFollows(authUser.id, "following");
    setMyFollowingIds(new Set(result.data.map((user) => user.id)));
  }, [authUser?.id]);

  const loadFollows = useCallback(async () => {
    if (!targetProfile?.id) {
      return;
    }

    setIsLoading(true);
    setError("");
    try {
      const result = await followRepository.getUserFollows(
        targetProfile.id,
        selectedType,
      );

      setFollows(result.data);
      setFollowersCount(result.meta.followers);
      setFollowingCount(result.meta.following);
    } catch {
      setError("Gagal memuat list followers/following.");
      setFollows([]);
    } finally {
      setIsLoading(false);
    }
  }, [selectedType, targetProfile?.id]);

  useEffect(() => {
    if (!authUser) {
      return;
    }

    if (!usernameParam || usernameParam === authUser.username) {
      setTargetProfile({
        id: authUser.id,
        username: authUser.username,
        full_name: myProfile?.full_name ?? authUser.full_name,
        photo_profile: myProfile?.photo_profile ?? authUser.photo_profile ?? null,
      });
      return;
    }

    let isCancelled = false;
    const loadTarget = async () => {
      try {
        setError("");
        const result = await profileRepository.getProfileByUsername(usernameParam);
        if (isCancelled) return;

        setTargetProfile({
          id: result.data.id,
          username: result.data.username,
          full_name: result.data.full_name,
          photo_profile: result.data.photo_profile,
        });
      } catch {
        if (!isCancelled) {
          setError("User tidak ditemukan.");
          setTargetProfile(null);
        }
      }
    };

    void loadTarget();
    return () => {
      isCancelled = true;
    };
  }, [authUser, myProfile?.full_name, myProfile?.photo_profile, usernameParam]);

  useEffect(() => {
    if (!authUser?.id) {
      return;
    }

    let isCancelled = false;
    const loadData = async () => {
      try {
        const result = await followRepository.getUserFollows(authUser.id, "following");
        if (isCancelled) return;
        setMyFollowingIds(new Set(result.data.map((user) => user.id)));
      } catch {
        if (!isCancelled) {
          setMyFollowingIds(new Set());
        }
      }
    };

    void loadData();
    return () => {
      isCancelled = true;
    };
  }, [authUser?.id]);

  useEffect(() => {
    if (!targetProfile?.id) {
      return;
    }

    let isCancelled = false;
    const loadData = async () => {
      try {
        setIsLoading(true);
        setError("");
        const result = await followRepository.getUserFollows(
          targetProfile.id,
          selectedType,
        );

        if (isCancelled) return;

        setFollows(result.data);
        setFollowersCount(result.meta.followers);
        setFollowingCount(result.meta.following);
      } catch {
        if (!isCancelled) {
          setError("Gagal memuat list followers/following.");
          setFollows([]);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadData();
    return () => {
      isCancelled = true;
    };
  }, [selectedType, targetProfile?.id]);

  const handleActionUser = async (user: FollowUser) => {
    if (!authUser?.id || actionLoadingUserId) {
      return;
    }

    if (user.id === authUser.id) {
      return;
    }

    try {
      setActionLoadingUserId(user.id);

      if (selectedType === "followers" && isOwnTargetProfile) {
        await followRepository.removeFollower(user.id);
      } else if (selectedType === "following" && isOwnTargetProfile) {
        await followRepository.unfollowUser(user.id);
      } else if (myFollowingIds.has(user.id)) {
        await followRepository.unfollowUser(user.id);
      } else {
        await followRepository.followUser(user.id);
      }

      await Promise.all([loadMyFollowing(), loadFollows()]);
    } catch {
      setError("Gagal memperbarui relasi follow.");
    } finally {
      setActionLoadingUserId(null);
    }
  };

  const titleName = useMemo(() => {
    if (!targetProfile) {
      return "Follows";
    }

    return targetProfile.full_name || targetProfile.username;
  }, [targetProfile]);

  return (
    <div className="min-h-screen bg-[#0f1014] text-[#f5f5f5]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1400px]">
        <LeftSidebar
          onLogout={() => {
            dispatch(logout());
            dispatch(clearProfile());
          }}
        />

        <main className="min-w-0 flex-1 border-x border-zinc-800">
          <header className="border-b border-zinc-800 px-5 py-4">
            <button
              type="button"
              onClick={() =>
                navigate(
                  targetProfile ? `/profile/${targetProfile.username}` : "/profile",
                )
              }
              className="text-sm text-zinc-400 transition hover:text-zinc-200">
              Back
            </button>
            <h1 className="text-[30px] font-bold leading-none">Follows</h1>
            <p className="mt-1 text-sm text-zinc-400">{titleName}</p>
          </header>

          <div className="grid grid-cols-2 border-b border-zinc-800 text-sm font-semibold">
            <button
              type="button"
              onClick={() => setSearchParams({ type: "followers" })}
              className={`px-4 py-3 text-center transition ${
                selectedType === "followers"
                  ? "border-b-2 border-[#00b733] text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}>
              Followers ({followersCount})
            </button>
            <button
              type="button"
              onClick={() => setSearchParams({ type: "following" })}
              className={`px-4 py-3 text-center transition ${
                selectedType === "following"
                  ? "border-b-2 border-[#00b733] text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}>
              Following ({followingCount})
            </button>
          </div>

          {error ? <p className="px-5 py-4 text-sm text-red-400">{error}</p> : null}

          {isLoading ? (
            <p className="px-5 py-5 text-sm text-zinc-400">Memuat data follows...</p>
          ) : follows.length === 0 ? (
            <p className="px-5 py-5 text-sm text-zinc-400">Belum ada data.</p>
          ) : (
            <div>
              {follows.map((user) => {
                const displayName = user.full_name || user.username;
                const isSelf = user.id === authUser?.id;
                const isFollowing = myFollowingIds.has(user.id);
                const isRemovingFollower =
                  selectedType === "followers" && isOwnTargetProfile && !isSelf;
                const canDirectUnfollowFromList =
                  selectedType === "following" && isOwnTargetProfile && !isSelf;
                const buttonLabel = isSelf
                  ? "You"
                  : isRemovingFollower
                    ? "Remove"
                    : canDirectUnfollowFromList
                      ? "Unfollow"
                    : isFollowing
                        ? "Unfollow"
                        : "Follow";
                const isButtonDisabled = isSelf || actionLoadingUserId === user.id;

                return (
                  <div
                    key={user.id}
                    className="flex items-start justify-between gap-3 border-b border-zinc-800 px-5 py-4">
                    <button
                      type="button"
                      onClick={() => navigate(`/profile/${user.username}`)}
                      className="flex min-w-0 flex-1 items-start gap-3 text-left">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#ffd9a8] via-[#f4c8ff] to-[#9ad9ff] text-sm font-bold text-zinc-900">
                        {user.photo_profile ? (
                          <img
                            src={user.photo_profile}
                            alt={displayName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          getInitials(displayName)
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-zinc-100">{displayName}</p>
                        <p className="truncate text-xs text-zinc-500">@{user.username}</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleActionUser(user)}
                      disabled={isButtonDisabled}
                      className={`rounded-full border px-3 py-1 text-xs ${
                        isSelf
                          ? "border-zinc-700 text-zinc-500"
                          : isRemovingFollower
                            ? "border-red-700 text-red-300 hover:bg-red-950/30"
                            : isFollowing
                            ? "border-zinc-600 text-zinc-300"
                            : "border-zinc-500 text-zinc-100"
                      } disabled:opacity-60`}>
                      {actionLoadingUserId === user.id ? "Updating..." : buttonLabel}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </main>

        <RightSidebar
          users={suggestedUsers}
          isLoading={isLoadingSuggestedUsers}
          error={suggestedUsersError}
          updatingUserId={updatingSuggestedUserId}
          onToggleFollow={toggleFollowSuggestedUser}
        />
      </div>
    </div>
  );
};

export default FollowsPage;
