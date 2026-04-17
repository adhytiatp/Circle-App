import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import type { RootState } from "../store";
import { logout } from "../store/authSlice";
import { clearProfile } from "../store/profileSlice";
import { LeftSidebar, RightSidebar } from "../components/home";
import { SearchThreadsSection, SearchUsersSection } from "../components/search";
import { useSuggestedUsers } from "../presentation/home/useSuggestedUsers";
import { searchRepository, type SearchUser } from "../data/search/searchRepository";
import { followRepository } from "../data/profile/followRepository";
import type { Thread } from "../domain/thread/entities";

const SearchPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const authUser = useSelector((state: RootState) => state.auth.user);
  const [query, setQuery] = useState(searchParams.get("q") ?? "");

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
      setSearchParams(trimmed ? { q: trimmed } : {}, { replace: true });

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
        const [usersData, threadsData] = await Promise.all([
          searchRepository.searchUsers(trimmed),
          searchRepository.searchThreads(trimmed),
        ]);
        setUsers(usersData);
        setThreads(threadsData);
      } catch {
        setError("Gagal memuat hasil pencarian.");
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [query, setSearchParams]);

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
                placeholder="Cari user atau thread posting..."
                className="w-full rounded-full border border-zinc-700 bg-zinc-800/60 py-2 pl-10 pr-4 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
              />
            </div>
          </header>

          {error ? <p className="px-4 py-3 text-sm text-red-400">{error}</p> : null}

          {!query.trim() ? (
            <p className="px-4 py-6 text-sm text-zinc-500">
              Ketik kata kunci untuk mulai mencari.
            </p>
          ) : isLoading ? (
            <p className="px-4 py-6 text-sm text-zinc-500">Mencari...</p>
          ) : (
            <div>
              <SearchUsersSection
                users={users}
                authUserId={authUser?.id}
                actionLoadingUserId={actionLoadingUserId}
                onClickUser={(username) => navigate(`/profile/${username}`)}
                onToggleFollow={(user) => {
                  void handleToggleFollowUser(user);
                }}
              />
              <SearchThreadsSection
                threads={threads}
                usersCount={users.length}
                onOpenThread={(threadId) => navigate(`/threads/${threadId}`)}
              />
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
