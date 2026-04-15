import api from "../../api/axiosClient";
import type { Thread } from "../../domain/thread/entities";

export type SearchUser = {
  id: number;
  username: string;
  full_name: string | null;
  bio: string | null;
  photo_profile: string | null;
  is_following: boolean;
};

type SearchUsersResponse = {
  data: SearchUser[];
};

type SearchThreadsResponse = {
  data: Thread[];
};

export const searchRepository = {
  async searchUsers(query: string, limit = 20): Promise<SearchUser[]> {
    const response = await api.get<SearchUsersResponse>("/users/search", {
      params: {
        q: query,
        limit,
      },
    });
    return response.data.data;
  },

  async searchThreads(query: string, limit = 20): Promise<Thread[]> {
    const response = await api.get<SearchThreadsResponse>("/threads/search", {
      params: {
        q: query,
        limit,
      },
    });
    return response.data.data;
  },
};
