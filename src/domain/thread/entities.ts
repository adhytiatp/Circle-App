export type ThreadAuthor = {
  id: number;
  username: string;
  full_name: string | null;
  photo_profile: string | null;
};

export type ThreadCommentItem = {
  id: number;
  thread_id: number;
  parent_reply_id: number | null;
  content: string | null;
  image: string | null;
  created_at: string;
  user_id: number;
  user: ThreadAuthor;
};

export type ThreadComment = ThreadCommentItem & {
  replies: ThreadCommentItem[];
};

export type ThreadLike = {
  id: number;
  user_id: number;
  created_at: string;
  user: {
    id: number;
    username: string;
    full_name: string | null;
    photo_profile: string | null;
  };
};

export type Thread = {
  id: number;
  content: string | null;
  image: string | null;
  created_at: string;
  created_by: number;
  author: ThreadAuthor;
  likes: Array<{
    id: number;
    user_id: number;
    user: {
      id: number;
      username: string;
      full_name: string | null;
    };
  }>;
  _count: {
    likes: number;
    replies: number;
  };
};

export type ThreadDetail = {
  id: number;
  content: string | null;
  image: string | null;
  created_at: string;
  created_by: number;
  author: ThreadAuthor;
  likes: ThreadLike[];
  replies: ThreadComment[];
  _count: {
    likes: number;
    replies: number;
  };
};

export type CreateThreadInput = {
  content: string | null;
  image: string | null;
  imageFile: File | null;
};

export type CreateCommentInput = {
  content: string | null;
  image: string | null;
  imageFile?: File | null;
  parentReplyId?: number;
};

export type UpdateThreadInput = {
  content: string | null;
};
