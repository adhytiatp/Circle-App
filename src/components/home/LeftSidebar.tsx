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
};

const LeftSidebar = ({ onLogout }: LeftSidebarProps) => {
  return (
    <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 border-r border-zinc-800 bg-[#111217] px-7 py-6 lg:block">
      <CircleBrand />

      <nav className="mt-8 space-y-2">
        <LeftBadgeItem label="Home" icon={faHouse} active />
        <LeftBadgeItem label="Search" icon={faMagnifyingGlass} />
        <LeftBadgeItem label="Follows" icon={faUserGroup} />
        <LeftBadgeItem label="Profile" icon={faUser} />
      </nav>

      <button
        type="button"
        className="mt-5 w-full rounded-full bg-[#00b733] px-4 py-2.5 text-lg font-bold text-white transition hover:bg-[#00c33f]"
      >
        Create Post
      </button>

      <button
        type="button"
        onClick={onLogout}
        className="absolute bottom-7 left-7 flex items-center gap-3 rounded-xl px-3 py-2 text-zinc-300 transition hover:bg-zinc-800/40"
      >
        <FontAwesomeIcon icon={faRightFromBracket} className="w-4" />
        <span>Logout</span>
      </button>
    </aside>
  );
};

export default LeftSidebar;
