import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Thread } from "../domain/thread/entities";

type ThreadLikeState = {
  liked: boolean;
  count: number;
};

type LikeState = {
  byThreadId: Record<number, ThreadLikeState>;
};

const initialState: LikeState = {
  byThreadId: {},
};

const normalizeLikeState = (
  thread: Thread,
  currentUserId?: number,
): ThreadLikeState => {
  const liked =
    currentUserId !== undefined &&
    thread.likes.some((like) => like.user_id === currentUserId);

  return {
    liked,
    count: thread._count.likes,
  };
};

const likeSlice = createSlice({
  name: "likes",
  initialState,
  reducers: {
    hydrateThreadLikes: (
      state,
      action: PayloadAction<{ threads: Thread[]; currentUserId?: number }>,
    ) => {
      const next: Record<number, ThreadLikeState> = {};
      action.payload.threads.forEach((thread) => {
        next[thread.id] = normalizeLikeState(thread, action.payload.currentUserId);
      });
      state.byThreadId = next;
    },
    toggleLikeOptimistic: (state, action: PayloadAction<{ threadId: number }>) => {
      const current = state.byThreadId[action.payload.threadId];
      if (!current) {
        state.byThreadId[action.payload.threadId] = { liked: true, count: 1 };
        return;
      }

      const willLike = !current.liked;
      current.liked = willLike;
      current.count = willLike ? current.count + 1 : Math.max(0, current.count - 1);
    },
  },
});

export const { hydrateThreadLikes, toggleLikeOptimistic } = likeSlice.actions;
export default likeSlice.reducer;
