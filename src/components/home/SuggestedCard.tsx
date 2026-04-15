import { getInitials } from "./utils";
import type { SuggestedUser } from "../../data/profile/followRepository";
import { useNavigate } from "react-router-dom";

type SuggestedCardProps = {
  users: SuggestedUser[];
  isLoading?: boolean;
  error?: string;
  updatingUserId?: number | null;
  onToggleFollow?: (user: SuggestedUser) => void;
};

const SuggestedCard = ({
  users,
  isLoading = false,
  error = "",
  updatingUserId = null,
  onToggleFollow,
}: SuggestedCardProps) => {
  const navigate = useNavigate();

  return (
    <div className="mt-3 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
      <h3 className="text-3xl font-bold">Suggested for you</h3>
      {error ? <p className="mt-3 text-xs text-red-400">{error}</p> : null}
      <div className="mt-4 space-y-3">
        {isLoading ? (
          <p className="text-sm text-zinc-400">Memuat user...</p>
        ) : users.length === 0 ? (
          <p className="text-sm text-zinc-400">Belum ada user suggestion.</p>
        ) : (
          users.map((user) => {
            const displayName = user.full_name || user.username;

            return (
              <div key={user.id} className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => navigate(`/profile/${user.username}`)}
                  className="flex min-w-0 items-center gap-3 text-left">
                  <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#ffd9a8] via-[#f4c8ff] to-[#9ad9ff] text-xs font-bold text-zinc-900">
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
                  onClick={() => onToggleFollow?.(user)}
                  disabled={updatingUserId === user.id}
                  className="rounded-full border border-zinc-600 px-4 py-1 text-sm text-zinc-200 disabled:opacity-70">
                  {updatingUserId === user.id
                    ? "Updating..."
                    : user.is_following
                      ? "Following"
                      : "Follow"}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default SuggestedCard;
