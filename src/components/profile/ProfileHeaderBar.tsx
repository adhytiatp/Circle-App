import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";

type ProfileHeaderBarProps = {
  displayName: string;
  postCount: number;
  onBack: () => void;
};

const ProfileHeaderBar = ({ displayName, postCount, onBack }: ProfileHeaderBarProps) => {
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-zinc-800 bg-[#0f1014]/95 px-4 py-2 backdrop-blur">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex h-9 w-9 items-center justify-center rounded-full text-zinc-200 transition hover:bg-zinc-800">
          <FontAwesomeIcon icon={faArrowLeft} />
        </button>
        <div>
          <p className="text-[24px] font-bold leading-none">{displayName}</p>
          <p className="mt-0.5 text-sm text-zinc-400">{postCount} posts</p>
        </div>
      </div>

      <button
        type="button"
        className="flex h-9 w-9 items-center justify-center rounded-full text-zinc-200 transition hover:bg-zinc-800">
        <FontAwesomeIcon icon={faMagnifyingGlass} />
      </button>
    </header>
  );
};

export default ProfileHeaderBar;
