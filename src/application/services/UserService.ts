import { AppError } from "../errors/AppError";
import type {
  FollowListType,
  UserRepository,
} from "../../domain/repositories/UserRepository";
import type { FileStorage } from "../ports/FileStorage";
import type { UserEventPublisher } from "../ports/UserEventPublisher";

export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly fileStorage?: FileStorage,
    private readonly userEventPublisher?: UserEventPublisher,
  ) {}

  async getUserFollows(input: {
    userIdParam: number;
    type?: string;
  }) {
    const { userIdParam, type } = input;

    if (!Number.isInteger(userIdParam)) {
      throw new AppError("ID user tidak valid", 400);
    }

    const resolvedType: FollowListType =
      type === "following" ? "following" : "followers";

    if (type && type !== "followers" && type !== "following") {
      throw new AppError("Query type harus followers atau following", 400);
    }

    const user = await this.userRepository.findById(userIdParam);
    if (!user) {
      throw new AppError("User tidak ditemukan", 404);
    }

    const [data, followers, following] = await Promise.all([
      this.userRepository.findFollowsByType(userIdParam, resolvedType),
      this.userRepository.countFollowers(userIdParam),
      this.userRepository.countFollowing(userIdParam),
    ]);

    return {
      data,
      meta: {
        type: resolvedType,
        total: data.length,
        followers,
        following,
      },
    };
  }

  async getSuggestedUsers(input: { userId?: number; limit?: number }) {
    const { userId, limit = 5 } = input;

    if (!userId) {
      throw new AppError("User tidak terautentikasi", 401);
    }

    const normalizedLimit = Number.isInteger(limit) ? limit : 5;
    const safeLimit = Math.min(Math.max(normalizedLimit, 1), 20);
    const data = await this.userRepository.findSuggestedUsers(userId, safeLimit);

    return { data };
  }

  async searchUsers(input: { userId?: number; query?: string; limit?: number }) {
    const { userId, query, limit = 20 } = input;

    if (!userId) {
      throw new AppError("User tidak terautentikasi", 401);
    }

    const searchQuery = query?.trim() ?? "";
    if (!searchQuery) {
      return { data: [] };
    }

    const normalizedLimit = Number.isInteger(limit) ? limit : 20;
    const safeLimit = Math.min(Math.max(normalizedLimit, 1), 50);
    const data = await this.userRepository.searchUsers(
      searchQuery,
      userId,
      safeLimit,
    );

    return { data };
  }

  async updateMyProfile(input: {
    userId?: number;
    full_name?: string;
    username?: string;
    bio?: string;
    photoProfileFile?: Express.Multer.File;
    backgroundPhotoFile?: Express.Multer.File;
  }) {
    const {
      userId,
      full_name,
      username,
      bio,
      photoProfileFile,
      backgroundPhotoFile,
    } = input;

    if (!userId) {
      throw new AppError("User tidak terautentikasi", 401);
    }

    const existingUser = await this.userRepository.findProfileById(userId);
    if (!existingUser) {
      throw new AppError("User tidak ditemukan", 404);
    }

    const trimmedUsername = username?.trim();
    if (trimmedUsername) {
      const duplicate = await this.userRepository.findByUsername(trimmedUsername);
      if (duplicate && duplicate.id !== userId) {
        throw new AppError("Username sudah digunakan", 400);
      }
    }

    let photoProfileUrl: string | null | undefined;
    if (photoProfileFile) {
      if (!this.fileStorage) {
        throw new AppError("Storage service belum tersedia", 500);
      }

      const savedFile = await this.fileStorage.save({
        buffer: photoProfileFile.buffer,
        mimeType: photoProfileFile.mimetype,
        originalName: photoProfileFile.originalname,
        folder: "profiles",
      });
      photoProfileUrl = savedFile.url;
    }

    let backgroundPhotoUrl: string | null | undefined;
    if (backgroundPhotoFile) {
      if (!this.fileStorage) {
        throw new AppError("Storage service belum tersedia", 500);
      }

      const savedFile = await this.fileStorage.save({
        buffer: backgroundPhotoFile.buffer,
        mimeType: backgroundPhotoFile.mimetype,
        originalName: backgroundPhotoFile.originalname,
        folder: "profiles",
      });
      backgroundPhotoUrl = savedFile.url;
    }

    const updatedUser = await this.userRepository.updateProfileById(userId, {
      full_name: full_name?.trim() || null,
      username: trimmedUsername || existingUser.username,
      bio: bio?.trim() || null,
      photo_profile: photoProfileUrl,
      background_photo: backgroundPhotoUrl,
    });

    return {
      message: "Profile berhasil diperbarui",
      data: updatedUser,
    };
  }

  async getProfileByUsername(input: { username?: string }) {
    const username = input.username?.trim();

    if (!username) {
      throw new AppError("Username tidak valid", 400);
    }

    const user = await this.userRepository.findProfileByUsername(username);
    if (!user) {
      throw new AppError("User tidak ditemukan", 404);
    }

    const [followers, following] = await Promise.all([
      this.userRepository.countFollowers(user.id),
      this.userRepository.countFollowing(user.id),
    ]);

    return {
      data: {
        ...user,
        followers,
        following,
      },
    };
  }

  async followUser(input: { userId?: number; targetUserId: number }) {
    const { userId, targetUserId } = input;

    if (!userId) {
      throw new AppError("User tidak terautentikasi", 401);
    }

    if (!Number.isInteger(targetUserId)) {
      throw new AppError("ID user target tidak valid", 400);
    }

    if (userId === targetUserId) {
      throw new AppError("Tidak bisa follow akun sendiri", 400);
    }

    const target = await this.userRepository.findById(targetUserId);
    if (!target) {
      throw new AppError("User target tidak ditemukan", 404);
    }

    const existing = await this.userRepository.findFollowRelation(userId, targetUserId);
    if (existing) {
      throw new AppError("Kamu sudah follow user ini", 400);
    }

    await this.userRepository.createFollow({
      followerId: userId,
      followingId: targetUserId,
    });

    const [
      followerFollowersCount,
      followerFollowingCount,
      followingFollowersCount,
      followingFollowingCount,
    ] = await Promise.all([
      this.userRepository.countFollowers(userId),
      this.userRepository.countFollowing(userId),
      this.userRepository.countFollowers(targetUserId),
      this.userRepository.countFollowing(targetUserId),
    ]);

    this.userEventPublisher?.publishFollowChanged({
      action: "follow",
      followerId: userId,
      followingId: targetUserId,
      followerFollowersCount,
      followerFollowingCount,
      followingFollowersCount,
      followingFollowingCount,
    });

    return { message: "Berhasil follow user" };
  }

  async unfollowUser(input: { userId?: number; targetUserId: number }) {
    const { userId, targetUserId } = input;

    if (!userId) {
      throw new AppError("User tidak terautentikasi", 401);
    }

    if (!Number.isInteger(targetUserId)) {
      throw new AppError("ID user target tidak valid", 400);
    }

    if (userId === targetUserId) {
      throw new AppError("Tidak bisa unfollow akun sendiri", 400);
    }

    const existing = await this.userRepository.findFollowRelation(userId, targetUserId);
    if (!existing) {
      throw new AppError("Relasi follow tidak ditemukan", 404);
    }

    await this.userRepository.deleteFollowById(existing.id);

    const [
      followerFollowersCount,
      followerFollowingCount,
      followingFollowersCount,
      followingFollowingCount,
    ] = await Promise.all([
      this.userRepository.countFollowers(userId),
      this.userRepository.countFollowing(userId),
      this.userRepository.countFollowers(targetUserId),
      this.userRepository.countFollowing(targetUserId),
    ]);

    this.userEventPublisher?.publishFollowChanged({
      action: "unfollow",
      followerId: userId,
      followingId: targetUserId,
      followerFollowersCount,
      followerFollowingCount,
      followingFollowersCount,
      followingFollowingCount,
    });

    return { message: "Berhasil unfollow user" };
  }

  async removeFollower(input: { userId?: number; targetFollowerId: number }) {
    const { userId, targetFollowerId } = input;

    if (!userId) {
      throw new AppError("User tidak terautentikasi", 401);
    }

    if (!Number.isInteger(targetFollowerId)) {
      throw new AppError("ID follower tidak valid", 400);
    }

    if (userId === targetFollowerId) {
      throw new AppError("Tidak bisa remove akun sendiri", 400);
    }

    const existing = await this.userRepository.findFollowRelation(
      targetFollowerId,
      userId,
    );
    if (!existing) {
      throw new AppError("Relasi follow tidak ditemukan", 404);
    }

    await this.userRepository.deleteFollowById(existing.id);

    const [
      followerFollowersCount,
      followerFollowingCount,
      followingFollowersCount,
      followingFollowingCount,
    ] = await Promise.all([
      this.userRepository.countFollowers(targetFollowerId),
      this.userRepository.countFollowing(targetFollowerId),
      this.userRepository.countFollowers(userId),
      this.userRepository.countFollowing(userId),
    ]);

    this.userEventPublisher?.publishFollowChanged({
      action: "unfollow",
      followerId: targetFollowerId,
      followingId: userId,
      followerFollowersCount,
      followerFollowingCount,
      followingFollowersCount,
      followingFollowingCount,
    });

    return { message: "Berhasil remove follower" };
  }
}
