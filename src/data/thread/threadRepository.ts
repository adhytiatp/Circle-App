import api from "../../api/axiosClient";
import type {
  CreateCommentInput,
  CreateThreadInput,
  Thread,
  ThreadComment,
} from "../../domain/thread/entities";

type GetThreadsResponse = {
  data: Thread[];
};

type GetThreadCommentsResponse = {
  data: ThreadComment[];
};

export const threadRepository = {
  async getAll(): Promise<Thread[]> {
    const response = await api.get<GetThreadsResponse>("/threads");
    return response.data.data;
  },

  async create(payload: CreateThreadInput): Promise<void> {
    await api.post("/threads", payload);
  },

  async remove(threadId: number): Promise<void> {
    await api.delete(`/threads/${threadId}`);
  },

  async getComments(threadId: number): Promise<ThreadComment[]> {
    const response = await api.get<GetThreadCommentsResponse>(`/threads/${threadId}/comments`);
    return response.data.data;
  },

  async createComment(threadId: number, payload: CreateCommentInput): Promise<void> {
    await api.post(`/threads/${threadId}/comments`, payload);
  },
};
