import { AppError } from "../errors/AppError";
import type { ThreadRepository } from "../../domain/repositories/ThreadRepository";

export class ThreadService {
  constructor(private readonly threadRepository: ThreadRepository) {}

  async createThread(input: {
    userId?: number;
    content?: string | null;
    image?: string | null;
  }) {
    const { userId, content, image } = input;

    if (!userId) {
      throw new AppError("User tidak terautentikasi", 401);
    }

    const thread = await this.threadRepository.create({
      userId,
      content: content ?? null,
      image: image ?? null,
    });

    return {
      message: "Thread berhasil dibuat",
      data: thread,
    };
  }

  async getAllThreads() {
    const threads = await this.threadRepository.findAllWithRelations();
    return { data: threads };
  }

  async createCommentOrReply(input: {
    userId?: number;
    threadId: number;
    parentReplyId?: number | null;
    content?: string | null;
    image?: string | null;
  }) {
    const { userId, threadId, parentReplyId, content, image } = input;

    if (!userId) {
      throw new AppError("User tidak terautentikasi", 401);
    }

    if (!Number.isInteger(threadId)) {
      throw new AppError("ID thread tidak valid", 400);
    }

    const trimmedContent = content?.trim() ?? "";
    const trimmedImage = image?.trim() ?? "";

    if (!trimmedContent && !trimmedImage) {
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

    const reply = await this.threadRepository.createReply({
      userId,
      threadId,
      parentReplyId: normalizedParentReplyId,
      content: trimmedContent || null,
      image: trimmedImage || null,
    });

    return {
      message:
        normalizedParentReplyId === null
          ? "Komentar berhasil dibuat"
          : "Balasan berhasil dibuat",
      data: reply,
    };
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
    return { message: "Thread berhasil dihapus" };
  }
}
