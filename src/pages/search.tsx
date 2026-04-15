import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import type { RootState } from "../store";
import { logout } from "../store/authSlice";
import { clearProfile } from "../store/profileSlice";
import { LeftSidebar, RightSidebar, getInitials } from "../components/home";
import { useSuggestedUsers } from "../presentation/home/useSuggestedUsers";
import { searchRepository, type SearchUser } from "../data/search/searchRepository";
import { followRepository } from "../data/profile/followRepository";
import type { Thread } from "../domain/thread/entities";
import { formatThreadRelativeTime } from "../domain/thread/useCases";

type SearchTab = "users" | "threads";

const SearchPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const authUser = useSelector((state: RootState) => state.auth.user);
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const tab: SearchTab =
    searchParams.get("tab") === "threads" ? "threads" : "users";

  const [users, setUsers] = useState<SearchUser[]>([]);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [isLoading, setIsLoading] = useState(false);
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

  useEffect(() => {
    const timeoutId = window.setTimeout(async () => {
      const trimmed = query.trim();
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set("tab", tab);
          if (trimmed) {
            next.set("q", trimmed);
          } else {
            next.delete("q");
          }
          return next;
        },
        { replace: true },
      );

      if (!trimmed) {
        setUsers([]);
        setThreads([]);
        setError("");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError("");
        if (tab === "users") {
          const data = await searchRepository.searchUsers(trimmed);
          setUsers(data);
          setThreads([]);
        } else {
          const data = await searchRepository.searchThreads(trimmed);
          setThreads(data);
          setUsers([]);
        }
      } catch {
        setError("Gagal memuat hasil pencarian.");
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [query, setSearchParams, tab]);

  const placeholderText = useMemo(
    () =>
      tab === "users"
        ? "Cari user (nama / username)"
        : "Cari thread (konten / nama user / username)",
    [tab],
  );

  const handleToggleFollowUser = async (user: SearchUser) => {
    if (!authUser || user.id === authUser.id || actionLoadingUserId) {
      return;
    }

    try {
      setActionLoadingUserId(user.id);
      if (user.is_following) {
        await followRepository.unfollowUser(user.id);
      } else {
        await followRepository.followUser(user.id);
      }

      setUsers((prev) =>
        prev.map((item) =>
          item.id === user.id
            ? { ...item, is_following: !item.is_following }
            : item,
        ),
      );
    } catch {
      setError("Gagal memperbarui status follow.");
    } finally {
      setActionLoadingUserId(null);
    }
  };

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
          <header className="border-b border-zinc-800 px-4 py-4">
            <div className="relative">
              <FontAwesomeIcon
                icon={faMagnifyingGlass}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={placeholderText}
                className="w-full rounded-full border border-zinc-700 bg-zinc-800/60 py-2 pl-10 pr-4 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
              />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <button
                type="button"
                onClick={() => setSearchParams({ tab: "users", q: query.trim() })}
                className={`rounded-lg border px-3 py-2 transition ${
                  tab === "users"
                    ? "border-[#00b733] bg-[#00b733]/10 text-zinc-100"
                    : "border-zinc-700 text-zinc-400 hover:text-zinc-200"
                }`}>
                Users
              </button>
              <button
                type="button"
                onClick={() => setSearchParams({ tab: "threads", q: query.trim() })}
                className={`rounded-lg border px-3 py-2 transition ${
                  tab === "threads"
                    ? "border-[#00b733] bg-[#00b733]/10 text-zinc-100"
                    : "border-zinc-700 text-zinc-400 hover:text-zinc-200"
                }`}>
                Threads
              </button>
            </div>
          </header>

          {error ? <p className="px-4 py-3 text-sm text-red-400">{error}</p> : null}

          {!query.trim() ? (
            <p className="px-4 py-6 text-sm text-zinc-500">
              Ketik kata kunci untuk mulai mencari.
            </p>
          ) : isLoading ? (
            <p className="px-4 py-6 text-sm text-zinc-500">Mencari...</p>
          ) : tab === "users" ? (
            users.length === 0 ? (
              <p className="px-4 py-6 text-sm text-zinc-500">User tidak ditemukan.</p>
            ) : (
              <div>
                {users.map((user) => {
                  const displayName = user.full_name || user.username;
                  const isSelf = user.id === authUser?.id;
                  return (
                    <div
                      key={user.id}
                      className="flex items-start justify-between gap-3 border-b border-zinc-800 px-4 py-3">
                      <button
                        type="button"
                        onClick={() => navigate(`/profile/${user.username}`)}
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
                          <p className="truncate text-sm font-semibold text-zinc-100">
                            {displayName}
                          </p>
                          <p className="truncate text-xs text-zinc-500">@{user.username}</p>
                          {user.bio ? (
                            <p className="mt-1 line-clamp-2 text-xs text-zinc-400">{user.bio}</p>
                          ) : null}
                        </div>
                      </button>
                      <button
                        type="button"
                        disabled={isSelf || actionLoadingUserId === user.id}
                        onClick={() => void handleToggleFollowUser(user)}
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
            )
          ) : threads.length === 0 ? (
            <p className="px-4 py-6 text-sm text-zinc-500">Thread tidak ditemukan.</p>
          ) : (
            <div>
              {threads.map((thread) => {
                const authorName = thread.author.full_name || thread.author.username;
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => navigate(`/threads/${thread.id}`)}
                    className="block w-full border-b border-zinc-800 px-4 py-3 text-left transition hover:bg-zinc-900/40">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#ffd9a8] via-[#f4c8ff] to-[#9ad9ff] text-sm font-bold text-zinc-900">
                        {thread.author.photo_profile ? (
                          <img
                            src={thread.author.photo_profile}
                            alt={authorName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          getInitials(authorName)
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold text-zinc-100">{authorName}</span>
                          <span className="text-zinc-500">@{thread.author.username}</span>
                          <span className="text-zinc-600">-</span>
                          <span className="text-zinc-500">
                            {formatThreadRelativeTime(thread.created_at)}
                          </span>
                        </div>
                        {thread.content ? (
                          <p className="mt-1 line-clamp-3 text-sm text-zinc-200">
                            {thread.content}
                          </p>
                        ) : null}
                        {thread.image ? (
                          <img
                            src={thread.image}
                            alt="thread"
                            className="mt-2 max-h-[220px] w-auto max-w-full rounded-xl border border-zinc-700 object-contain"
                          />
                        ) : null}
                      </div>
                    </div>
                  </button>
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

export default SearchPage;
