import api from "../../api/axiosClient";

type FollowType = "followers" | "following";

type FollowUser = {
  id: number;
  username: string;
  full_name: string | null;
  photo_profile: string | null;
};

type GetUserFollowsResponse = {
  data: FollowUser[];
  meta: {
    type: FollowType;
    total: number;
    followers: number;
    following: number;
  };
};

type SuggestedUser = {
  id: number;
  username: string;
  full_name: string | null;
  photo_profile: string | null;
  is_following: boolean;
};

type GetSuggestedUsersResponse = {
  data: SuggestedUser[];
};

export const followRepository = {
  async getUserFollows(userId: number, type: FollowType) {
    const response = await api.get<GetUserFollowsResponse>(`/users/${userId}/follows`, {
      params: { type },
    });

    return response.data;
  },

  async followUser(targetUserId: number) {
    await api.post(`/users/${targetUserId}/follow`);
  },

  async unfollowUser(targetUserId: number) {
    await api.delete(`/users/${targetUserId}/follow`);
  },

  async removeFollower(targetFollowerId: number) {
    await api.delete(`/users/${targetFollowerId}/follower`);
  },

  async getSuggestedUsers(limit = 5) {
    const response = await api.get<GetSuggestedUsersResponse>("/users/suggestions", {
      params: { limit },
    });

    return response.data;
  },
};

export type { FollowType, FollowUser, SuggestedUser };
