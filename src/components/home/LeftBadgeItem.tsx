import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";

type LeftBadgeItemProps = {
  label: string;
  icon: IconDefinition;
  active?: boolean;
};

const LeftBadgeItem = ({ label, icon, active = false }: LeftBadgeItemProps) => {
  return (
    <button
      type="button"
      className={`flex w-full items-center rounded-xl px-3 py-2 text-left transition ${
        active
          ? "bg-zinc-800/60 font-semibold text-zinc-100"
          : "text-zinc-300 hover:bg-zinc-800/40"
      } justify-center lg:justify-start lg:gap-3`}
    >
      <FontAwesomeIcon icon={icon} className="w-4" />
      <span className="hidden lg:inline">{label}</span>
    </button>
  );
};

export default LeftBadgeItem;
