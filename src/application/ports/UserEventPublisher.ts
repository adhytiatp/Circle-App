export type FollowChangedPayload = {
  action: "follow" | "unfollow";
  followerId: number;
  followingId: number;
  followerFollowersCount: number;
  followerFollowingCount: number;
  followingFollowersCount: number;
  followingFollowingCount: number;
};

export interface UserEventPublisher {
  publishFollowChanged(payload: FollowChangedPayload): void;
}
