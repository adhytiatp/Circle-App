import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { Link } from "react-router-dom";

type LeftBadgeItemProps = {
  label: string;
  icon: IconDefinition;
  active?: boolean;
  disableHover?: boolean;
  to: string;
};

const LeftBadgeItem = ({
  label,
  icon,
  active = false,
  disableHover = false,
  to,
}: LeftBadgeItemProps) => {
  const inactiveClass = disableHover
    ? "text-zinc-300"
    : "text-zinc-300 hover:bg-zinc-900 hover:text-zinc-100";

  return (
    <Link
      to={to}
      className={`group mx-auto flex h-12 w-12 items-center justify-center rounded-full text-left text-xl transition xl:mx-0 xl:h-auto xl:w-fit xl:justify-start xl:gap-4 xl:px-4 xl:py-3 ${
        active
          ? "bg-zinc-900/70 font-bold text-zinc-100"
          : inactiveClass
      }`}
      aria-current={active ? "page" : undefined}
    >
      <FontAwesomeIcon
        icon={icon}
        className={`w-6 transition ${
          active
            ? "text-zinc-100"
            : disableHover
              ? "text-zinc-300"
              : "text-zinc-300 group-hover:text-zinc-100"
        }`}
      />
      <span
        className={`hidden text-xl leading-none xl:inline ${active ? "font-bold" : "font-medium"}`}>
        {label}
      </span>
    </Link>
  );
};

export default LeftBadgeItem;
