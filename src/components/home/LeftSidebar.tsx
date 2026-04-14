import CircleBrand from "./CircleBrand";
import LeftBadgeItem from "./LeftBadgeItem";
import {
  faHouse,
  faMagnifyingGlass,
  faUser,
  faUserGroup,
  faRightFromBracket,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

type LeftSidebarProps = {
  onLogout: () => void;
  onCreatePost?: () => void;
};

const LeftSidebar = ({ onLogout, onCreatePost }: LeftSidebarProps) => {
  return (
    <aside className="sticky top-0 h-screen w-[86px] shrink-0 border-r border-zinc-800 bg-[#111217] px-3 py-5 lg:w-[260px] lg:px-7 lg:py-6">
      <div className="hidden lg:block">
        <CircleBrand />
      </div>
      <div className="flex justify-center lg:hidden">
        <span className="text-3xl font-bold text-[#00b733]">c</span>
      </div>

      <nav className="mt-8 space-y-2">
        <LeftBadgeItem label="Home" icon={faHouse} active />
        <LeftBadgeItem label="Search" icon={faMagnifyingGlass} />
        <LeftBadgeItem label="Follows" icon={faUserGroup} />
        <LeftBadgeItem label="Profile" icon={faUser} />
      </nav>

      <button
        type="button"
        onClick={onCreatePost}
        className="mt-5 flex w-full items-center justify-center rounded-full bg-[#00b733] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#00c33f] lg:text-lg">
        <span className="lg:hidden">Post</span>
        <span className="hidden lg:inline">Create Post</span>
      </button>

      <button
        type="button"
        onClick={onLogout}
        className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center rounded-xl px-3 py-2 text-zinc-300 transition hover:bg-zinc-800/40 lg:bottom-7 lg:left-7 lg:translate-x-0 lg:gap-3">
        <FontAwesomeIcon icon={faRightFromBracket} className="w-4" />
        <span className="hidden lg:inline">Logout</span>
      </button>
    </aside>
  );
};

export default LeftSidebar;
