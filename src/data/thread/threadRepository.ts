import api from "../../api/axiosClient";
import type {
  CreateCommentInput,
  CreateThreadInput,
  ThreadDetail,
  Thread,
  ThreadComment,
  UpdateThreadInput,
} from "../../domain/thread/entities";

type GetThreadsResponse = {
  data: Thread[];
};

type GetThreadCommentsResponse = {
  data: ThreadComment[];
};

type GetThreadDetailResponse = {
  data: ThreadDetail;
};

export const threadRepository = {
  async getAll(): Promise<Thread[]> {
    const response = await api.get<GetThreadsResponse>("/threads");
    return response.data.data;
  },

  async create(payload: CreateThreadInput): Promise<void> {
    const formData = new FormData();

    if (payload.content) {
      formData.append("content", payload.content);
    }

    if (payload.image) {
      formData.append("image_url", payload.image);
    }

    if (payload.imageFile) {
      formData.append("image", payload.imageFile);
    }

    await api.post("/threads", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  async remove(threadId: number): Promise<void> {
    await api.delete(`/threads/${threadId}`);
  },

  async update(threadId: number, payload: UpdateThreadInput): Promise<void> {
    await api.put(`/threads/${threadId}`, {
      content: payload.content,
    });
  },

  async getComments(threadId: number): Promise<ThreadComment[]> {
    const response = await api.get<GetThreadCommentsResponse>(`/threads/${threadId}/comments`);
    return response.data.data;
  },

  async getDetail(threadId: number): Promise<ThreadDetail> {
    try {
      const response = await api.get<GetThreadDetailResponse>(`/threads/${threadId}`);
      return response.data.data;
    } catch (error: unknown) {
      const status = (error as { response?: { status?: number } })?.response?.status;
      if (status !== 404) {
        throw error;
      }
    }

    const [threads, comments] = await Promise.all([this.getAll(), this.getComments(threadId)]);
    const thread = threads.find((item) => item.id === threadId);
    if (!thread) {
      throw new Error("Thread tidak ditemukan");
    }
    return {
      id: thread.id,
      content: thread.content,
      image: thread.image,
      created_at: thread.created_at,
      created_by: thread.created_by,
      author: thread.author,
      likes: thread.likes.map((like) => ({
        id: like.id,
        user_id: like.user_id,
        created_at: new Date().toISOString(),
        user: {
          id: like.user.id,
          username: like.user.username,
          full_name: like.user.full_name,
          photo_profile: null,
        },
      })),
      replies: comments,
      _count: thread._count,
    };
  },

  async createComment(threadId: number, payload: CreateCommentInput): Promise<void> {
    const formData = new FormData();

    if (payload.content) {
      formData.append("content", payload.content);
    }

    if (payload.image) {
      formData.append("image_url", payload.image);
    }

    if (payload.imageFile) {
      formData.append("image", payload.imageFile);
    }

    if (payload.parentReplyId !== undefined) {
      formData.append("parentReplyId", String(payload.parentReplyId));
    }

    await api.post(`/threads/${threadId}/comments`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  async updateComment(
    threadId: number,
    commentId: number,
    payload: { content: string | null },
  ): Promise<void> {
    await api.put(`/threads/${threadId}/comments/${commentId}`, {
      content: payload.content,
    });
  },

  async deleteComment(threadId: number, commentId: number): Promise<void> {
    await api.delete(`/threads/${threadId}/comments/${commentId}`);
  },

  async like(threadId: number): Promise<void> {
    await api.post(`/threads/${threadId}/likes`);
  },

  async unlike(threadId: number): Promise<void> {
    await api.delete(`/threads/${threadId}/likes`);
  },
};
