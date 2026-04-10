import { getInitials } from "./utils";

type SuggestedCardProps = {
  users: string[];
};

const SuggestedCard = ({ users }: SuggestedCardProps) => {
  return (
    <div className="mt-3 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
      <h3 className="text-3xl font-bold">Suggested for you</h3>
      <div className="mt-4 space-y-3">
        {users.map((name, idx) => (
          <div key={name} className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#ffd9a8] via-[#f4c8ff] to-[#9ad9ff] text-xs font-bold text-zinc-900">
                {getInitials(name)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-zinc-100">{name}</p>
                <p className="truncate text-xs text-zinc-500">
                  @{name.toLowerCase().replaceAll(" ", "")}
                </p>
              </div>
            </div>
            <button
              type="button"
              className="rounded-full border border-zinc-600 px-4 py-1 text-sm text-zinc-200"
            >
              {idx === 0 ? "Following" : "Follow"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SuggestedCard;
