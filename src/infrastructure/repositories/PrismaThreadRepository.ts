import type {
  ThreadComment,
  ThreadDetail,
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
        content: true,
        image: true,
      },
    });
  }

  async updateById(threadId: number, data: { content: string | null }) {
    return prisma.thread.update({
      where: { id: threadId },
      data: {
        content: data.content,
      },
      select: {
        id: true,
        content: true,
        image: true,
        created_at: true,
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
        user_id: true,
        content: true,
        image: true,
      },
    });
  }

  async updateReplyById(
    replyId: number,
    data: { content: string | null; updated_by: number },
  ) {
    return prisma.reply.update({
      where: { id: replyId },
      data: {
        content: data.content,
        updated_by: data.updated_by,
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

  async deleteReplyById(replyId: number) {
    await prisma.reply.delete({
      where: { id: replyId },
    });
  }

  async findLikeByThreadAndUser(threadId: number, userId: number) {
    return prisma.like.findUnique({
      where: {
        user_id_thread_id: {
          user_id: userId,
          thread_id: threadId,
        },
      },
      select: {
        id: true,
        thread_id: true,
        user_id: true,
      },
    });
  }

  async createLike(data: { threadId: number; userId: number }) {
    return prisma.like.create({
      data: {
        thread_id: data.threadId,
        user_id: data.userId,
        created_by: data.userId,
      },
      select: {
        id: true,
        thread_id: true,
        user_id: true,
        created_at: true,
      },
    });
  }

  async deleteLikeById(likeId: number) {
    await prisma.like.delete({ where: { id: likeId } });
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

  async findThreadDetailById(threadId: number): Promise<ThreadDetail | null> {
    const thread = await prisma.thread.findUnique({
      where: { id: threadId },
      select: {
        id: true,
        content: true,
        image: true,
        created_at: true,
        created_by: true,
        author: {
          select: {
            id: true,
            username: true,
            full_name: true,
            photo_profile: true,
          },
        },
        likes: {
          orderBy: { created_at: "desc" },
          select: {
            id: true,
            user_id: true,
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
        replies: {
          where: { parent_reply_id: null },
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
        },
        _count: {
          select: {
            likes: true,
            replies: true,
          },
        },
      },
    });

    if (!thread) {
      return null;
    }

    const replies = thread.replies.map((comment) => {
      const { children, ...commentData } = comment;
      return {
        ...commentData,
        replies: children,
      };
    });

    return {
      id: thread.id,
      content: thread.content,
      image: thread.image,
      created_at: thread.created_at,
      created_by: thread.created_by,
      author: thread.author,
      likes: thread.likes,
      replies,
      _count: thread._count,
    };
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

  async searchThreads(query: string, limit: number): Promise<ThreadWithRelations[]> {
    return prisma.thread.findMany({
      where: {
        OR: [
          {
            content: {
              contains: query,
              mode: "insensitive",
            },
          },
          {
            author: {
              is: {
                username: {
                  contains: query,
                  mode: "insensitive",
                },
              },
            },
          },
          {
            author: {
              is: {
                full_name: {
                  contains: query,
                  mode: "insensitive",
                },
              },
            },
          },
        ],
      },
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
      take: limit,
    });
  }
}
