import { Response } from "express";
import { AppError } from "../../../application/errors/AppError";
import { ThreadService } from "../../../application/services/ThreadService";
import { PrismaThreadRepository } from "../../../infrastructure/repositories/PrismaThreadRepository";
import { imageUploadQueue } from "../../../infrastructure/queue/imageUploadQueue";
import { WebSocketThreadEventPublisher } from "../../../infrastructure/realtime/WebSocketThreadEventPublisher";
import { fileStorage } from "../../../infrastructure/storage/fileStorage";
import { AuthRequest } from "../middlewares/authMiddleware";

const threadService = new ThreadService(
  new PrismaThreadRepository(),
  fileStorage,
  new WebSocketThreadEventPublisher(),
  imageUploadQueue,
);

const handleError = (error: unknown, res: Response) => {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({ message: error.message });
  }

  return res.status(500).json({ message: "Terjadi kesalahan server", error });
};

export const createThread = async (req: AuthRequest, res: Response) => {
  try {
    const result = await threadService.createThread({
      userId: req.user?.id,
      content: req.body?.content,
      image: req.body?.image_url ?? req.body?.image,
      imageFile: req.file,
    });

    return res.status(201).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const getAllThreads = async (_req: AuthRequest, res: Response) => {
  try {
    const result = await threadService.getAllThreads();
    return res.status(200).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const searchThreads = async (req: AuthRequest, res: Response) => {
  try {
    const limitQuery = req.query.limit;
    const limit =
      typeof limitQuery === "string" && limitQuery.trim() !== ""
        ? Number(limitQuery)
        : undefined;

    const result = await threadService.searchThreads({
      query: typeof req.query.q === "string" ? req.query.q : undefined,
      limit,
    });
    return res.status(200).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const updateThread = async (req: AuthRequest, res: Response) => {
  try {
    const result = await threadService.updateThread({
      userId: req.user?.id,
      threadId: Number(req.params.id),
      content: req.body?.content,
    });

    return res.status(200).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const getThreadDetail = async (req: AuthRequest, res: Response) => {
  try {
    const result = await threadService.getThreadDetail({
      threadId: Number(req.params.id),
    });

    return res.status(200).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const createCommentOrReply = async (req: AuthRequest, res: Response) => {
  try {
    const parentReplyId =
      req.body?.parentReplyId === undefined || req.body?.parentReplyId === null
        ? undefined
        : Number(req.body.parentReplyId);

    const result = await threadService.createCommentOrReply({
      userId: req.user?.id,
      threadId: Number(req.params.id),
      parentReplyId,
      content: req.body?.content,
      image: req.body?.image_url ?? req.body?.image,
      imageFile: req.file,
    });

    return res.status(201).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const likeThread = async (req: AuthRequest, res: Response) => {
  try {
    const result = await threadService.likeThread({
      userId: req.user?.id,
      threadId: Number(req.params.id),
    });

    return res.status(201).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const unlikeThread = async (req: AuthRequest, res: Response) => {
  try {
    const result = await threadService.unlikeThread({
      userId: req.user?.id,
      threadId: Number(req.params.id),
    });

    return res.status(200).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const getThreadComments = async (req: AuthRequest, res: Response) => {
  try {
    const result = await threadService.getThreadComments({
      threadId: Number(req.params.id),
    });

    return res.status(200).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const updateThreadReply = async (req: AuthRequest, res: Response) => {
  try {
    const result = await threadService.updateReply({
      userId: req.user?.id,
      threadId: Number(req.params.id),
      replyId: Number(req.params.commentId),
      content: req.body?.content,
    });

    return res.status(200).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const deleteThreadReply = async (req: AuthRequest, res: Response) => {
  try {
    const result = await threadService.deleteReply({
      userId: req.user?.id,
      threadId: Number(req.params.id),
      replyId: Number(req.params.commentId),
    });

    return res.status(200).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const deleteThread = async (req: AuthRequest, res: Response) => {
  try {
    const result = await threadService.deleteThread({
      userId: req.user?.id,
      threadId: Number(req.params.id),
    });

    return res.status(200).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};
