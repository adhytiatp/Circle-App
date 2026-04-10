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
  findById(threadId: number): Promise<{ id: number; created_by: number } | null>;
  findReplyById(
    replyId: number,
  ): Promise<{ id: number; thread_id: number; parent_reply_id: number | null } | null>;
  findCommentsByThreadId(threadId: number): Promise<ThreadComment[]>;
  deleteById(threadId: number): Promise<void>;
  findAllWithRelations(): Promise<ThreadWithRelations[]>;
}
