import { AppError } from "../errors/AppError";
import type { ThreadRepository } from "../../domain/repositories/ThreadRepository";
import type { FileStorage } from "../ports/FileStorage";
import type { ThreadEventPublisher } from "../ports/ThreadEventPublisher";
import type { ImageUploadQueue } from "../ports/ImageUploadQueue";

export class ThreadService {
  constructor(
    private readonly threadRepository: ThreadRepository,
    private readonly fileStorage?: FileStorage,
    private readonly threadEventPublisher?: ThreadEventPublisher,
    private readonly imageUploadQueue?: ImageUploadQueue,
  ) {}

  async createThread(input: {
    userId?: number;
    content?: string | null;
    image?: string | null;
    imageFile?: Express.Multer.File;
  }) {
    const { userId, content, image, imageFile } = input;

    if (!userId) {
      throw new AppError("User tidak terautentikasi", 401);
    }

    const trimmedContent = content?.trim() ?? "";
    const trimmedImage = image?.trim() ?? "";

    if (!trimmedContent && !trimmedImage && !imageFile) {
      throw new AppError("Thread tidak boleh kosong", 400);
    }

    let resolvedImage = trimmedImage || null;
    if (imageFile) {
      if (!this.fileStorage) {
        throw new AppError("Storage service belum tersedia", 500);
      }

      const savedFile = await this.fileStorage.save({
        buffer: imageFile.buffer,
        mimeType: imageFile.mimetype,
        originalName: imageFile.originalname,
        folder: "threads",
      });
      resolvedImage = savedFile.url;
    }

    const thread = await this.threadRepository.create({
      userId,
      content: trimmedContent || null,
      image: resolvedImage,
    });

    if (imageFile && resolvedImage && this.imageUploadQueue) {
      this.imageUploadQueue.enqueue({
        threadId: thread.id,
        userId,
        imageUrl: resolvedImage,
        mimeType: imageFile.mimetype,
        size: imageFile.size,
      });
    }

    this.threadEventPublisher?.publishThreadCreated(thread);

    return {
      message: "Thread berhasil dibuat",
      data: thread,
    };
  }

  async getAllThreads() {
    const threads = await this.threadRepository.findAllWithRelations();
    return { data: threads };
  }

  async searchThreads(input: { query?: string; limit?: number }) {
    const { query, limit = 20 } = input;
    const searchQuery = query?.trim() ?? "";
    if (!searchQuery) {
      return { data: [] };
    }

    const normalizedLimit = Number.isInteger(limit) ? limit : 20;
    const safeLimit = Math.min(Math.max(normalizedLimit, 1), 50);
    const threads = await this.threadRepository.searchThreads(
      searchQuery,
      safeLimit,
    );
    return { data: threads };
  }

  async updateThread(input: {
    userId?: number;
    threadId: number;
    content?: string | null;
  }) {
    const { userId, threadId, content } = input;

    if (!userId) {
      throw new AppError("User tidak terautentikasi", 401);
    }

    if (!Number.isInteger(threadId)) {
      throw new AppError("ID thread tidak valid", 400);
    }

    const thread = await this.threadRepository.findById(threadId);
    if (!thread) {
      throw new AppError("Thread tidak ditemukan", 404);
    }

    if (thread.created_by !== userId) {
      throw new AppError("Kamu tidak punya akses untuk mengedit thread ini", 403);
    }

    const trimmedContent = content?.trim() ?? "";
    if (!trimmedContent && !thread.image) {
      throw new AppError("Thread tidak boleh kosong", 400);
    }

    const updatedThread = await this.threadRepository.updateById(threadId, {
      content: trimmedContent || null,
    });

    this.threadEventPublisher?.publishThreadUpdated(updatedThread);

    return {
      message: "Thread berhasil diperbarui",
      data: updatedThread,
    };
  }

  async getThreadDetail(input: { threadId: number }) {
    const { threadId } = input;

    if (!Number.isInteger(threadId)) {
      throw new AppError("ID thread tidak valid", 400);
    }

    const thread = await this.threadRepository.findThreadDetailById(threadId);
    if (!thread) {
      throw new AppError("Thread tidak ditemukan", 404);
    }

    return { data: thread };
  }

  async createCommentOrReply(input: {
    userId?: number;
    threadId: number;
    parentReplyId?: number | null;
    content?: string | null;
    image?: string | null;
    imageFile?: Express.Multer.File;
  }) {
    const { userId, threadId, parentReplyId, content, image, imageFile } = input;

    if (!userId) {
      throw new AppError("User tidak terautentikasi", 401);
    }

    if (!Number.isInteger(threadId)) {
      throw new AppError("ID thread tidak valid", 400);
    }

    const trimmedContent = content?.trim() ?? "";
    const trimmedImage = image?.trim() ?? "";

    if (!trimmedContent && !trimmedImage && !imageFile) {
      throw new AppError("Komentar atau gambar wajib diisi", 400);
    }

    const thread = await this.threadRepository.findById(threadId);
    if (!thread) {
      throw new AppError("Thread tidak ditemukan", 404);
    }

    let normalizedParentReplyId: number | null = null;
    if (parentReplyId !== undefined && parentReplyId !== null) {
      if (!Number.isInteger(parentReplyId)) {
        throw new AppError("ID komentar tidak valid", 400);
      }

      const parentReply = await this.threadRepository.findReplyById(parentReplyId);
      if (!parentReply) {
        throw new AppError("Komentar tujuan tidak ditemukan", 404);
      }

      if (parentReply.thread_id !== threadId) {
        throw new AppError("Komentar tidak berada di thread yang sama", 400);
      }

      if (parentReply.parent_reply_id !== null) {
        throw new AppError("Reply hanya bisa dibuat ke komentar utama", 400);
      }

      normalizedParentReplyId = parentReply.id;
    }

    let resolvedImage = trimmedImage || null;
    if (imageFile) {
      if (!this.fileStorage) {
        throw new AppError("Storage service belum tersedia", 500);
      }

      const savedFile = await this.fileStorage.save({
        buffer: imageFile.buffer,
        mimeType: imageFile.mimetype,
        originalName: imageFile.originalname,
        folder: "replies",
      });
      resolvedImage = savedFile.url;
    }

    const reply = await this.threadRepository.createReply({
      userId,
      threadId,
      parentReplyId: normalizedParentReplyId,
      content: trimmedContent || null,
      image: resolvedImage,
    });

    this.threadEventPublisher?.publishThreadCommentCreated({
      threadId,
      commentId: reply.id,
      parentReplyId: normalizedParentReplyId,
    });

    return {
      message:
        normalizedParentReplyId === null
          ? "Komentar berhasil dibuat"
          : "Balasan berhasil dibuat",
      data: reply,
    };
  }

  async likeThread(input: { userId?: number; threadId: number }) {
    const { userId, threadId } = input;

    if (!userId) {
      throw new AppError("User tidak terautentikasi", 401);
    }

    if (!Number.isInteger(threadId)) {
      throw new AppError("ID thread tidak valid", 400);
    }

    const thread = await this.threadRepository.findById(threadId);
    if (!thread) {
      throw new AppError("Thread tidak ditemukan", 404);
    }

    const existingLike = await this.threadRepository.findLikeByThreadAndUser(threadId, userId);
    if (existingLike) {
      throw new AppError("Thread sudah di-like", 400);
    }

    const like = await this.threadRepository.createLike({ threadId, userId });
    this.threadEventPublisher?.publishThreadLiked({ threadId, userId });
    return {
      message: "Thread berhasil di-like",
      data: like,
    };
  }

  async unlikeThread(input: { userId?: number; threadId: number }) {
    const { userId, threadId } = input;

    if (!userId) {
      throw new AppError("User tidak terautentikasi", 401);
    }

    if (!Number.isInteger(threadId)) {
      throw new AppError("ID thread tidak valid", 400);
    }

    const thread = await this.threadRepository.findById(threadId);
    if (!thread) {
      throw new AppError("Thread tidak ditemukan", 404);
    }

    const existingLike = await this.threadRepository.findLikeByThreadAndUser(threadId, userId);
    if (!existingLike) {
      throw new AppError("Like tidak ditemukan", 404);
    }

    await this.threadRepository.deleteLikeById(existingLike.id);
    this.threadEventPublisher?.publishThreadUnliked({ threadId, userId });
    return { message: "Like berhasil dihapus" };
  }

  async getThreadComments(input: { threadId: number }) {
    const { threadId } = input;

    if (!Number.isInteger(threadId)) {
      throw new AppError("ID thread tidak valid", 400);
    }

    const thread = await this.threadRepository.findById(threadId);
    if (!thread) {
      throw new AppError("Thread tidak ditemukan", 404);
    }

    const comments = await this.threadRepository.findCommentsByThreadId(threadId);
    return { data: comments };
  }

  async updateReply(input: {
    userId?: number;
    threadId: number;
    replyId: number;
    content?: string | null;
  }) {
    const { userId, threadId, replyId, content } = input;

    if (!userId) {
      throw new AppError("User tidak terautentikasi", 401);
    }

    if (!Number.isInteger(threadId) || !Number.isInteger(replyId)) {
      throw new AppError("ID thread atau reply tidak valid", 400);
    }

    const reply = await this.threadRepository.findReplyById(replyId);
    if (!reply) {
      throw new AppError("Reply tidak ditemukan", 404);
    }

    if (reply.thread_id !== threadId) {
      throw new AppError("Reply tidak berada di thread yang sama", 400);
    }

    if (reply.user_id !== userId) {
      throw new AppError("Kamu tidak punya akses untuk mengedit reply ini", 403);
    }

    const trimmedContent = content?.trim() ?? "";
    if (!trimmedContent && !reply.image) {
      throw new AppError("Reply tidak boleh kosong", 400);
    }

    const updatedReply = await this.threadRepository.updateReplyById(replyId, {
      content: trimmedContent || null,
      updated_by: userId,
    });

    this.threadEventPublisher?.publishThreadCommentUpdated({
      threadId,
      commentId: replyId,
    });

    return {
      message: "Reply berhasil diperbarui",
      data: updatedReply,
    };
  }

  async deleteReply(input: {
    userId?: number;
    threadId: number;
    replyId: number;
  }) {
    const { userId, threadId, replyId } = input;

    if (!userId) {
      throw new AppError("User tidak terautentikasi", 401);
    }

    if (!Number.isInteger(threadId) || !Number.isInteger(replyId)) {
      throw new AppError("ID thread atau reply tidak valid", 400);
    }

    const reply = await this.threadRepository.findReplyById(replyId);
    if (!reply) {
      throw new AppError("Reply tidak ditemukan", 404);
    }

    if (reply.thread_id !== threadId) {
      throw new AppError("Reply tidak berada di thread yang sama", 400);
    }

    if (reply.user_id !== userId) {
      throw new AppError("Kamu tidak punya akses untuk menghapus reply ini", 403);
    }

    await this.threadRepository.deleteReplyById(replyId);
    this.threadEventPublisher?.publishThreadCommentDeleted({
      threadId,
      commentId: replyId,
    });

    return {
      message: "Reply berhasil dihapus",
    };
  }

  async deleteThread(input: { userId?: number; threadId: number }) {
    const { userId, threadId } = input;

    if (!userId) {
      throw new AppError("User tidak terautentikasi", 401);
    }

    if (!Number.isInteger(threadId)) {
      throw new AppError("ID thread tidak valid", 400);
    }

    const thread = await this.threadRepository.findById(threadId);
    if (!thread) {
      throw new AppError("Thread tidak ditemukan", 404);
    }

    if (thread.created_by !== userId) {
      throw new AppError("Kamu tidak punya akses untuk menghapus thread ini", 403);
    }

    await this.threadRepository.deleteById(threadId);
    this.threadEventPublisher?.publishThreadDeleted({ threadId });
    return { message: "Thread berhasil dihapus" };
  }
}
