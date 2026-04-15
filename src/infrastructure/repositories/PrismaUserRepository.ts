import type {
  FollowListType,
  FollowUserPreview,
  SearchUserPreview,
  SuggestedUserPreview,
  UserRepository,
} from "../../domain/repositories/UserRepository";
import { prisma } from "../database/prisma";

export class PrismaUserRepository implements UserRepository {
  async findById(userId: number) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
  }

  async findProfileById(userId: number) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        full_name: true,
        email: true,
        bio: true,
        photo_profile: true,
        background_photo: true,
        created_at: true,
      },
    });
  }

  async findProfileByUsername(username: string) {
    return prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        full_name: true,
        email: true,
        bio: true,
        photo_profile: true,
        background_photo: true,
        created_at: true,
      },
    });
  }

  async findByUsername(username: string) {
    return prisma.user.findUnique({
      where: { username },
      select: { id: true, username: true },
    });
  }

  async findFollowRelation(followerId: number, followingId: number) {
    return prisma.following.findUnique({
      where: {
        follower_id_following_id: {
          follower_id: followerId,
          following_id: followingId,
        },
      },
      select: { id: true },
    });
  }

  async createFollow(data: { followerId: number; followingId: number }) {
    return prisma.following.create({
      data: {
        follower_id: data.followerId,
        following_id: data.followingId,
      },
      select: { id: true },
    });
  }

  async deleteFollowById(followId: number) {
    await prisma.following.delete({
      where: { id: followId },
    });
  }

  async updateProfileById(
    userId: number,
    data: {
      full_name?: string | null;
      username?: string;
      bio?: string | null;
      photo_profile?: string | null;
      background_photo?: string | null;
    },
  ) {
    return prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        username: true,
        full_name: true,
        email: true,
        bio: true,
        photo_profile: true,
        background_photo: true,
        created_at: true,
      },
    });
  }

  async findFollowsByType(userId: number, type: FollowListType): Promise<FollowUserPreview[]> {
    const follows = await prisma.following.findMany({
      where:
        type === "followers"
          ? { following_id: userId }
          : { follower_id: userId },
      orderBy: { created_at: "desc" },
      select:
        type === "followers"
          ? {
              follower: {
                select: {
                  id: true,
                  username: true,
                  full_name: true,
                  photo_profile: true,
                },
              },
            }
          : {
              following: {
                select: {
                  id: true,
                  username: true,
                  full_name: true,
                  photo_profile: true,
                },
              },
            },
    });

    return follows.map((row) =>
      type === "followers" ? row.follower : row.following,
    );
  }

  async findSuggestedUsers(userId: number, limit: number): Promise<SuggestedUserPreview[]> {
    const users = await prisma.user.findMany({
      where: {
        id: { not: userId },
      },
      orderBy: {
        created_at: "desc",
      },
      take: limit,
      select: {
        id: true,
        username: true,
        full_name: true,
        photo_profile: true,
        following: {
          where: {
            follower_id: userId,
          },
          select: {
            id: true,
          },
          take: 1,
        },
      },
    });

    return users.map((user) => ({
      id: user.id,
      username: user.username,
      full_name: user.full_name,
      photo_profile: user.photo_profile,
      is_following: user.following.length > 0,
    }));
  }

  async searchUsers(
    query: string,
    viewerId: number,
    limit: number,
  ): Promise<SearchUserPreview[]> {
    const users = await prisma.user.findMany({
      where: {
        OR: [
          {
            full_name: {
              contains: query,
              mode: "insensitive",
            },
          },
          {
            username: {
              contains: query,
              mode: "insensitive",
            },
          },
        ],
      },
      orderBy: {
        created_at: "desc",
      },
      take: limit,
      select: {
        id: true,
        username: true,
        full_name: true,
        bio: true,
        photo_profile: true,
        following: {
          where: {
            follower_id: viewerId,
          },
          select: { id: true },
          take: 1,
        },
      },
    });

    return users.map((user) => ({
      id: user.id,
      username: user.username,
      full_name: user.full_name,
      bio: user.bio,
      photo_profile: user.photo_profile,
      is_following: user.following.length > 0,
    }));
  }

  async countFollowers(userId: number) {
    return prisma.following.count({
      where: { following_id: userId },
    });
  }

  async countFollowing(userId: number) {
    return prisma.following.count({
      where: { follower_id: userId },
    });
  }
}
