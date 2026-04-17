import { getInitials } from "../home";
import type { SearchUser } from "../../data/search/searchRepository";

type SearchUsersSectionProps = {
  users: SearchUser[];
  authUserId?: number;
  actionLoadingUserId: number | null;
  onClickUser: (username: string) => void;
  onToggleFollow: (user: SearchUser) => void;
};

const SearchUsersSection = ({
  users,
  authUserId,
  actionLoadingUserId,
  onClickUser,
  onToggleFollow,
}: SearchUsersSectionProps) => {
  if (users.length === 0) {
    return null;
  }

  return (
    <section className="border-b border-zinc-800">
      <div className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
        Users
      </div>
      <div>
        {users.map((user) => {
          const displayName = user.full_name || user.username;
          const isSelf = user.id === authUserId;
          return (
            <div
              key={user.id}
              className="flex items-start justify-between gap-3 border-t border-zinc-800 px-4 py-3">
              <button
                type="button"
                onClick={() => onClickUser(user.username)}
                className="flex min-w-0 flex-1 items-start gap-3 text-left">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#ffd9a8] via-[#f4c8ff] to-[#9ad9ff] text-sm font-bold text-zinc-900">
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
                  {user.bio ? (
                    <p className="mt-1 line-clamp-2 text-xs text-zinc-400">{user.bio}</p>
                  ) : null}
                </div>
              </button>
              <button
                type="button"
                disabled={isSelf || actionLoadingUserId === user.id}
                onClick={() => onToggleFollow(user)}
                className={`rounded-full border px-3 py-1 text-xs disabled:opacity-60 ${
                  isSelf
                    ? "border-zinc-700 text-zinc-500"
                    : user.is_following
                      ? "border-zinc-600 text-zinc-300"
                      : "border-zinc-500 text-zinc-100"
                }`}>
                {isSelf
                  ? "You"
                  : actionLoadingUserId === user.id
                    ? "Updating..."
                    : user.is_following
                      ? "Following"
                      : "Follow"}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default SearchUsersSection;
