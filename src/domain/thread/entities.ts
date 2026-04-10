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

export type Thread = {
  id: number;
  content: string | null;
  image: string | null;
  created_at: string;
  created_by: number;
  author: ThreadAuthor;
  _count: {
    likes: number;
    replies: number;
  };
};

export type CreateThreadInput = {
  content: string | null;
  image: string | null;
};

export type CreateCommentInput = {
  content: string | null;
  image: string | null;
  parentReplyId?: number;
};
