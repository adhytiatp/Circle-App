export type FollowListType = "followers" | "following";

export type FollowUserPreview = {
  id: number;
  username: string;
  full_name: string | null;
  photo_profile: string | null;
};

export type SuggestedUserPreview = {
  id: number;
  username: string;
  full_name: string | null;
  photo_profile: string | null;
  is_following: boolean;
};

export type SearchUserPreview = {
  id: number;
  username: string;
  full_name: string | null;
  bio: string | null;
  photo_profile: string | null;
  is_following: boolean;
};

export type UserProfile = {
  id: number;
  username: string;
  full_name: string | null;
  email: string;
  bio: string | null;
  photo_profile: string | null;
  background_photo?: string | null;
  created_at: Date;
};

export interface UserRepository {
  findById(userId: number): Promise<{ id: number } | null>;
  findProfileById(userId: number): Promise<UserProfile | null>;
  findProfileByUsername(username: string): Promise<UserProfile | null>;
  findByUsername(username: string): Promise<{ id: number; username: string } | null>;
  findFollowRelation(
    followerId: number,
    followingId: number,
  ): Promise<{ id: number } | null>;
  createFollow(data: { followerId: number; followingId: number }): Promise<{ id: number }>;
  deleteFollowById(followId: number): Promise<void>;
  updateProfileById(
    userId: number,
    data: {
      full_name?: string | null;
      username?: string;
      bio?: string | null;
      photo_profile?: string | null;
      background_photo?: string | null;
    },
  ): Promise<UserProfile>;
  findFollowsByType(userId: number, type: FollowListType): Promise<FollowUserPreview[]>;
  findSuggestedUsers(userId: number, limit: number): Promise<SuggestedUserPreview[]>;
  searchUsers(query: string, viewerId: number, limit: number): Promise<SearchUserPreview[]>;
  countFollowers(userId: number): Promise<number>;
  countFollowing(userId: number): Promise<number>;
}
