import { Response } from "express";
import { AppError } from "../../../application/errors/AppError";
import { UserService } from "../../../application/services/UserService";
import { PrismaUserRepository } from "../../../infrastructure/repositories/PrismaUserRepository";
import { WebSocketUserEventPublisher } from "../../../infrastructure/realtime/WebSocketUserEventPublisher";
import { fileStorage } from "../../../infrastructure/storage/fileStorage";
import { AuthRequest } from "../middlewares/authMiddleware";

const userService = new UserService(
  new PrismaUserRepository(),
  fileStorage,
  new WebSocketUserEventPublisher(),
);

const handleError = (error: unknown, res: Response) => {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({ message: error.message });
  }

  return res.status(500).json({ message: "Terjadi kesalahan server", error });
};

export const getUserFollows = async (req: AuthRequest, res: Response) => {
  try {
    const result = await userService.getUserFollows({
      userIdParam: Number(req.params.id),
      type: typeof req.query.type === "string" ? req.query.type : undefined,
    });

    return res.status(200).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const getSuggestedUsers = async (req: AuthRequest, res: Response) => {
  try {
    const limitQuery = req.query.limit;
    const limit =
      typeof limitQuery === "string" && limitQuery.trim() !== ""
        ? Number(limitQuery)
        : undefined;

    const result = await userService.getSuggestedUsers({
      userId: req.user?.id,
      limit,
    });

    return res.status(200).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const searchUsers = async (req: AuthRequest, res: Response) => {
  try {
    const limitQuery = req.query.limit;
    const limit =
      typeof limitQuery === "string" && limitQuery.trim() !== ""
        ? Number(limitQuery)
        : undefined;

    const result = await userService.searchUsers({
      userId: req.user?.id,
      query: typeof req.query.q === "string" ? req.query.q : undefined,
      limit,
    });

    return res.status(200).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const updateMyProfile = async (req: AuthRequest, res: Response) => {
  try {
    const files = (req.files as
      | {
          photo_profile?: Express.Multer.File[];
          background_photo?: Express.Multer.File[];
        }
      | undefined) ?? { };

    const result = await userService.updateMyProfile({
      userId: req.user?.id,
      full_name: req.body?.full_name,
      username: req.body?.username,
      bio: req.body?.bio,
      photoProfileFile: files.photo_profile?.[0],
      backgroundPhotoFile: files.background_photo?.[0],
    });

    return res.status(200).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const getProfileByUsername = async (req: AuthRequest, res: Response) => {
  try {
    const usernameParam = req.params.username;
    const result = await userService.getProfileByUsername({
      username: Array.isArray(usernameParam) ? usernameParam[0] : usernameParam,
    });

    return res.status(200).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const followUser = async (req: AuthRequest, res: Response) => {
  try {
    const result = await userService.followUser({
      userId: req.user?.id,
      targetUserId: Number(req.params.id),
    });

    return res.status(201).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const unfollowUser = async (req: AuthRequest, res: Response) => {
  try {
    const result = await userService.unfollowUser({
      userId: req.user?.id,
      targetUserId: Number(req.params.id),
    });

    return res.status(200).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const removeFollower = async (req: AuthRequest, res: Response) => {
  try {
    const result = await userService.removeFollower({
      userId: req.user?.id,
      targetFollowerId: Number(req.params.id),
    });

    return res.status(200).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};
