type ThreadAuthor = {
  id: number;
  username: string;
  full_name: string | null;
  photo_profile: string | null;
};

type ThreadLikePreview = {
  id: number;
  user_id: number;
  user: {
    id: number;
    username: string;
    full_name: string | null;
  };
};

type ThreadReplyPreview = {
  id: number;
  parent_reply_id: number | null;
  content: string | null;
  image: string | null;
  created_at: Date;
  user: {
    id: number;
    username: string;
    full_name: string | null;
    photo_profile: string | null;
  };
};

type ThreadLikeDetail = {
  id: number;
  user_id: number;
  created_at: Date;
  user: {
    id: number;
    username: string;
    full_name: string | null;
    photo_profile: string | null;
  };
};

export type ThreadComment = {
  id: number;
  thread_id: number;
  parent_reply_id: number | null;
  content: string | null;
  image: string | null;
  created_at: Date;
  user_id: number;
  user: {
    id: number;
    username: string;
    full_name: string | null;
    photo_profile: string | null;
  };
  replies: Array<{
    id: number;
    thread_id: number;
    parent_reply_id: number | null;
    content: string | null;
    image: string | null;
    created_at: Date;
    user_id: number;
    user: {
      id: number;
      username: string;
      full_name: string | null;
      photo_profile: string | null;
    };
  }>;
};

export type ThreadDetail = {
  id: number;
  content: string | null;
  image: string | null;
  created_at: Date;
  created_by: number;
  author: ThreadAuthor;
  likes: ThreadLikeDetail[];
  replies: ThreadComment[];
  _count: {
    likes: number;
    replies: number;
  };
};

export type ThreadWithRelations = {
  id: number;
  content: string | null;
  image: string | null;
  created_at: Date;
  created_by: number;
  author: ThreadAuthor;
  likes: ThreadLikePreview[];
  replies: ThreadReplyPreview[];
  _count: {
    likes: number;
    replies: number;
  };
};

export interface ThreadRepository {
  create(data: {
    content: string | null;
    image: string | null;
    userId: number;
  }): Promise<{
    id: number;
    content: string | null;
    image: string | null;
    created_at: Date;
    created_by: number;
  }>;
  createReply(data: {
    threadId: number;
    userId: number;
    parentReplyId: number | null;
    content: string | null;
    image: string | null;
  }): Promise<{
    id: number;
    thread_id: number;
    parent_reply_id: number | null;
    content: string | null;
    image: string | null;
    created_at: Date;
    user_id: number;
    user: {
      id: number;
      username: string;
      full_name: string | null;
      photo_profile: string | null;
    };
  }>;
  findById(
    threadId: number,
  ): Promise<{ id: number; created_by: number; content: string | null; image: string | null } | null>;
  findReplyById(
    replyId: number,
  ): Promise<{
    id: number;
    thread_id: number;
    parent_reply_id: number | null;
    user_id: number;
    content: string | null;
    image: string | null;
  } | null>;
  updateReplyById(
    replyId: number,
    data: {
      content: string | null;
      updated_by: number;
    },
  ): Promise<{
    id: number;
    thread_id: number;
    parent_reply_id: number | null;
    content: string | null;
    image: string | null;
    created_at: Date;
    user_id: number;
    user: {
      id: number;
      username: string;
      full_name: string | null;
      photo_profile: string | null;
    };
  }>;
  deleteReplyById(replyId: number): Promise<void>;
  findLikeByThreadAndUser(
    threadId: number,
    userId: number,
  ): Promise<{ id: number; thread_id: number; user_id: number } | null>;
  createLike(data: { threadId: number; userId: number }): Promise<{
    id: number;
    thread_id: number;
    user_id: number;
    created_at: Date;
  }>;
  deleteLikeById(likeId: number): Promise<void>;
  updateById(
    threadId: number,
    data: {
      content: string | null;
    },
  ): Promise<{
    id: number;
    content: string | null;
    image: string | null;
    created_at: Date;
    created_by: number;
  }>;
  findThreadDetailById(threadId: number): Promise<ThreadDetail | null>;
  findCommentsByThreadId(threadId: number): Promise<ThreadComment[]>;
  deleteById(threadId: number): Promise<void>;
  findAllWithRelations(): Promise<ThreadWithRelations[]>;
  searchThreads(query: string, limit: number): Promise<ThreadWithRelations[]>;
}
