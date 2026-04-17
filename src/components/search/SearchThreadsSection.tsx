import type { Thread } from "../../domain/thread/entities";
import { formatThreadRelativeTime } from "../../domain/thread/useCases";
import { getInitials } from "../home";

type SearchThreadsSectionProps = {
  threads: Thread[];
  usersCount: number;
  onOpenThread: (threadId: number) => void;
};

const SearchThreadsSection = ({
  threads,
  usersCount,
  onOpenThread,
}: SearchThreadsSectionProps) => {
  return (
    <section>
      <div className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
        Threads
      </div>
      {threads.length === 0 && usersCount === 0 ? (
        <p className="px-4 pb-4 text-sm text-zinc-500">Hasil tidak ditemukan.</p>
      ) : threads.length === 0 ? (
        <p className="px-4 pb-4 text-sm text-zinc-500">Thread tidak ditemukan.</p>
      ) : (
        <div>
          {threads.map((thread) => {
            const authorName = thread.author.full_name || thread.author.username;
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => onOpenThread(thread.id)}
                className="block w-full border-t border-zinc-800 px-4 py-3 text-left transition hover:bg-zinc-900/40">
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
                      <p className="mt-1 line-clamp-3 text-sm text-zinc-200">{thread.content}</p>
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
    </section>
  );
};

export default SearchThreadsSection;
