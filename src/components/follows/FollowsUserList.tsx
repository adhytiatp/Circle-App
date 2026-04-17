import { getInitials } from "../home";
import type { FollowType, FollowUser } from "../../data/profile/followRepository";

type FollowsUserListProps = {
  users: FollowUser[];
  selectedType: FollowType;
  isOwnTargetProfile: boolean;
  myFollowingIds: Set<number>;
  authUserId?: number;
  actionLoadingUserId: number | null;
  onClickUser: (username: string) => void;
  onActionUser: (user: FollowUser) => void;
};

const FollowsUserList = ({
  users,
  selectedType,
  isOwnTargetProfile,
  myFollowingIds,
  authUserId,
  actionLoadingUserId,
  onClickUser,
  onActionUser,
}: FollowsUserListProps) => {
  return (
    <div>
      {users.map((user) => {
        const displayName = user.full_name || user.username;
        const isSelf = user.id === authUserId;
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
              onClick={() => onClickUser(user.username)}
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
              onClick={() => onActionUser(user)}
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
  );
};

export default FollowsUserList;
