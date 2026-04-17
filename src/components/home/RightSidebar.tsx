import type { SuggestedUser } from "../../data/profile/followRepository";
import MyProfileCard from "./MyProfileCard";
import SuggestedCard from "./SuggestedCard";

type RightSidebarProps = {
  users: SuggestedUser[];
  isLoading?: boolean;
  error?: string;
  updatingUserId?: number | null;
  onToggleFollow?: (user: SuggestedUser) => void;
};

const RightSidebar = ({
  users,
  isLoading = false,
  error = "",
  updatingUserId = null,
  onToggleFollow,
}: RightSidebarProps) => {
  return (
    <aside className="sticky top-0 hidden h-screen w-[350px] shrink-0 self-start overflow-y-auto bg-[#0f1014] px-5 py-6 xl:block">
      <MyProfileCard />

      <SuggestedCard
        users={users}
        isLoading={isLoading}
        error={error}
        updatingUserId={updatingUserId}
        onToggleFollow={onToggleFollow}
      />

      <div className="mt-3 rounded-2xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-sm text-zinc-400">
        Developed by Adhytia Tri Putra
        <br />
        Powered by DU DumbWays Indonesia . #1Coding Bootcamp
      </div>
    </aside>
  );
};

export default RightSidebar;
