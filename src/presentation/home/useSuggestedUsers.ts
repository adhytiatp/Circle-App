import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../../store";
import {
  followRepository,
  type SuggestedUser,
} from "../../data/profile/followRepository";

export const useSuggestedUsers = () => {
  const authUser = useSelector((state: RootState) => state.auth.user);
  const [users, setUsers] = useState<SuggestedUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);

  const loadSuggestedUsers = useCallback(async () => {
    if (!authUser?.id) {
      setUsers([]);
      return;
    }

    try {
      setIsLoading(true);
      setError("");
      const response = await followRepository.getSuggestedUsers(5);
      setUsers(response.data);
    } catch {
      setUsers([]);
      setError("Gagal memuat suggested users.");
    } finally {
      setIsLoading(false);
    }
  }, [authUser?.id]);

  const toggleFollowSuggestedUser = useCallback(async (user: SuggestedUser) => {
    try {
      setUpdatingUserId(user.id);
      if (user.is_following) {
        await followRepository.unfollowUser(user.id);
      } else {
        await followRepository.followUser(user.id);
      }

      setUsers((prev) =>
        prev.map((item) =>
          item.id === user.id
            ? { ...item, is_following: !item.is_following }
            : item,
        ),
      );
    } catch {
      // Keep existing state if request fails.
    } finally {
      setUpdatingUserId(null);
    }
  }, []);

  useEffect(() => {
    void loadSuggestedUsers();
  }, [loadSuggestedUsers]);

  return {
    suggestedUsers: users,
    isLoadingSuggestedUsers: isLoading,
    suggestedUsersError: error,
    updatingSuggestedUserId: updatingUserId,
    reloadSuggestedUsers: loadSuggestedUsers,
    toggleFollowSuggestedUser,
  };
};
