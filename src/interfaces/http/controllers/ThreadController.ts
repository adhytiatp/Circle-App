import { Response } from "express";
import { AppError } from "../../../application/errors/AppError";
import { ThreadService } from "../../../application/services/ThreadService";
import { PrismaThreadRepository } from "../../../infrastructure/repositories/PrismaThreadRepository";
import { AuthRequest } from "../middlewares/authMiddleware";

const threadService = new ThreadService(new PrismaThreadRepository());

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
      image: req.body?.image,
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
      image: req.body?.image,
    });

    return res.status(201).json(result);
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
