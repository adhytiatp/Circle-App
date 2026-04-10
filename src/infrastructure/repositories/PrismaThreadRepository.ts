import type {
  ThreadComment,
  ThreadRepository,
  ThreadWithRelations,
} from "../../domain/repositories/ThreadRepository";
import { prisma } from "../database/prisma";

export class PrismaThreadRepository implements ThreadRepository {
  async create(data: { content: string | null; image: string | null; userId: number }) {
    return prisma.thread.create({
      data: {
        content: data.content,
        image: data.image,
        created_by: data.userId,
      },
    });
  }

  async findById(threadId: number) {
    return prisma.thread.findUnique({
      where: { id: threadId },
      select: {
        id: true,
        created_by: true,
      },
    });
  }

  async createReply(data: {
    threadId: number;
    userId: number;
    parentReplyId: number | null;
    content: string | null;
    image: string | null;
  }) {
    return prisma.reply.create({
      data: {
        thread_id: data.threadId,
        user_id: data.userId,
        parent_reply_id: data.parentReplyId,
        content: data.content,
        image: data.image,
        created_by: data.userId,
      },
      select: {
        id: true,
        thread_id: true,
        parent_reply_id: true,
        content: true,
        image: true,
        created_at: true,
        user_id: true,
        user: {
          select: {
            id: true,
            username: true,
            full_name: true,
            photo_profile: true,
          },
        },
      },
    });
  }

  async findReplyById(replyId: number) {
    return prisma.reply.findUnique({
      where: { id: replyId },
      select: {
        id: true,
        thread_id: true,
        parent_reply_id: true,
      },
    });
  }

  async findCommentsByThreadId(threadId: number): Promise<ThreadComment[]> {
    return prisma.reply.findMany({
      where: {
        thread_id: threadId,
        parent_reply_id: null,
      },
      orderBy: { created_at: "desc" },
      select: {
        id: true,
        thread_id: true,
        parent_reply_id: true,
        content: true,
        image: true,
        created_at: true,
        user_id: true,
        user: {
          select: {
            id: true,
            username: true,
            full_name: true,
            photo_profile: true,
          },
        },
        children: {
          orderBy: { created_at: "asc" },
          select: {
            id: true,
            thread_id: true,
            parent_reply_id: true,
            content: true,
            image: true,
            created_at: true,
            user_id: true,
            user: {
              select: {
                id: true,
                username: true,
                full_name: true,
                photo_profile: true,
              },
            },
          },
        },
      },
    }).then((comments) =>
      comments.map((comment) => {
        const { children, ...commentData } = comment;
        return {
          ...commentData,
          replies: children,
        };
      }),
    );
  }

  async deleteById(threadId: number) {
    await prisma.thread.delete({ where: { id: threadId } });
  }

  async findAllWithRelations(): Promise<ThreadWithRelations[]> {
    return prisma.thread.findMany({
      include: {
        author: {
          select: {
            id: true,
            username: true,
            full_name: true,
            photo_profile: true,
          },
        },
        likes: {
          take: 5,
          orderBy: { created_at: "desc" },
          select: {
            id: true,
            user_id: true,
            user: {
              select: {
                id: true,
                username: true,
                full_name: true,
              },
            },
          },
        },
        replies: {
          take: 3,
          where: { parent_reply_id: null },
          orderBy: { created_at: "desc" },
          select: {
            id: true,
            parent_reply_id: true,
            content: true,
            image: true,
            created_at: true,
            user: {
              select: {
                id: true,
                username: true,
                full_name: true,
                photo_profile: true,
              },
            },
          },
        },
        _count: {
          select: {
            likes: true,
            replies: true,
          },
        },
      },
      orderBy: {
        created_at: "desc",
      },
    });
  }
}
