import StackBrand from "./StackBrand";
import LeftBadgeItem from "./LeftBadgeItem";
import { useEffect, useState } from "react";
import {
  faHouse,
  faMagnifyingGlass,
  faUser,
  faUserGroup,
  faMoon,
  faRightFromBracket,
  faSun,
  faPen,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../store";

type LeftSidebarProps = {
  onLogout: () => void;
  onCreatePost?: () => void;
};

const LeftSidebar = ({ onLogout, onCreatePost }: LeftSidebarProps) => {
  const [theme, setTheme] = useState<"night" | "day">("night");
  const location = useLocation();
  const pathname = location.pathname;
  const authUser = useSelector((state: RootState) => state.auth.user);
  const profileUser = useSelector((state: RootState) => state.profile.data);
  const currentUsername =
    (profileUser?.username ?? authUser?.username ?? "").toLowerCase().trim();
  const profilePathUsername = pathname.startsWith("/profile/")
    ? pathname.replace("/profile/", "").toLowerCase().trim()
    : "";
  const isOwnProfileRoute =
    pathname === "/profile" ||
    (Boolean(profilePathUsername) && profilePathUsername === currentUsername);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme-mode");
    const nextTheme: "night" | "day" = savedTheme === "day" ? "day" : "night";
    setTheme(nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
  }, []);

  const handleToggleTheme = () => {
    const nextTheme = theme === "night" ? "day" : "night";
    setTheme(nextTheme);
    localStorage.setItem("theme-mode", nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
  };

  return (
    <aside className="sticky top-0 h-screen w-[86px] shrink-0 border-r border-zinc-800 bg-[#0f1014] px-2 py-3 xl:w-[280px] xl:px-4 xl:py-4 app-sidebar">
      <div className="flex h-full flex-col items-center xl:items-stretch">
        <Link
          to="/"
          className="flex h-12 w-12 items-center justify-center rounded-full text-3xl font-bold text-zinc-100 transition hover:bg-zinc-900 xl:h-auto xl:w-fit xl:justify-start xl:rounded-xl xl:px-4 xl:py-2"
          aria-label="Home">
          <span className="xl:hidden">S</span>
          <span className="hidden xl:block">
            <StackBrand />
          </span>
        </Link>

        <nav className="mt-3 w-full space-y-1.5">
          <LeftBadgeItem
            to="/"
            label="Home"
            icon={faHouse}
            active={pathname === "/" || pathname.startsWith("/threads/")}
          />
          <LeftBadgeItem
            to="/search"
            label="Search"
            icon={faMagnifyingGlass}
            active={pathname === "/search"}
          />
          <LeftBadgeItem
            to="/follows"
            label="Following"
            icon={faUserGroup}
            active={pathname.startsWith("/follows")}
          />
          <LeftBadgeItem
            to="/profile"
            label="Profile"
            icon={faUser}
            active={isOwnProfileRoute}
            disableHover={pathname.startsWith("/profile/") && !isOwnProfileRoute}
          />
        </nav>

        <button
          type="button"
          onClick={onCreatePost}
          className="mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#00b733] text-base font-bold text-white transition hover:bg-[#00c33f] xl:h-auto xl:w-full xl:px-4 xl:py-3 xl:text-lg">
          <FontAwesomeIcon icon={faPen} className="w-4 xl:hidden" />
          <span className="hidden xl:inline">Post</span>
        </button>

        <div className="mt-auto flex w-full flex-col items-center gap-1 pb-2 xl:items-stretch">
          <button
            type="button"
            onClick={handleToggleTheme}
            className="flex h-11 w-11 items-center justify-center rounded-full text-zinc-300 transition hover:bg-zinc-900 xl:h-auto xl:w-full xl:justify-start xl:gap-3 xl:px-4 xl:py-3">
            <FontAwesomeIcon
              icon={theme === "night" ? faSun : faMoon}
              className="w-5"
            />
            <span className="hidden text-base font-medium xl:inline">
              {theme === "night" ? "Day" : "Night"}
            </span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="flex h-11 w-11 items-center justify-center rounded-full text-zinc-300 transition hover:bg-zinc-900 xl:h-auto xl:w-full xl:justify-start xl:gap-3 xl:px-4 xl:py-3">
            <FontAwesomeIcon icon={faRightFromBracket} className="w-5" />
            <span className="hidden text-base font-medium xl:inline">
              Logout
            </span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default LeftSidebar;
