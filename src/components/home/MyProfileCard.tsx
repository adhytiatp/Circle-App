import { getInitials } from "./utils";

type MyProfileCardProps = {
  displayName: string;
  profileHandle: string;
};

const MyProfileCard = ({ displayName, profileHandle }: MyProfileCardProps) => {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
      <h3 className="text-2xl font-bold">My Profile</h3>
      <div className="mt-4 h-20 rounded-xl bg-gradient-to-r from-[#c6dc8e] via-[#e8d88f] to-[#8de7d4]" />
      <div className="-mt-7 flex items-end justify-between">
        <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-zinc-900 bg-gradient-to-br from-[#ffd9a8] via-[#f4c8ff] to-[#9ad9ff] text-lg font-bold text-zinc-900">
          {getInitials(displayName)}
        </div>
        <button
          type="button"
          className="rounded-full border border-zinc-600 px-4 py-1 text-sm"
        >
          Edit Profile
        </button>
      </div>
      <p className="mt-3 text-3xl font-bold">{displayName}</p>
      <p className="text-zinc-500">{profileHandle}</p>
      <p className="mt-2 text-zinc-300">picked over by the worms, and weird fishes</p>
      <p className="mt-3 text-zinc-400">291 Following 23 Followers</p>
    </div>
  );
};

export default MyProfileCard;
