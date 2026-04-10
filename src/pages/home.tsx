import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/authSlice";
import type { RootState } from "../store";
import {
  LeftSidebar,
  MyProfileCard,
  SuggestedCard,
  getInitials,
} from "../components/home";
import { Box, Text } from "@chakra-ui/react";
import { ThreadList } from "../components/thread";
import { useHomeThreads } from "../presentation/home/useHomeThreads";
import { suggestedUsers } from "../presentation/home/constants";

const Home = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const {
    threads,
    commentsByThreadId,
    loadingCommentsByThreadId,
    submittingCommentByThreadId,
    content,
    setContent,
    image,
    setImage,
    showImageInput,
    setShowImageInput,
    error,
    isLoading,
    isSubmitting,
    loadThreads,
    loadComments,
    createCommentOrReply,
    createThread,
    deleteThread,
  } = useHomeThreads();

  const displayName = useMemo(() => {
    if (!user) return "Guest";
    return user.full_name || user.username;
  }, [user]);

  const profileHandle = useMemo(() => {
    if (!user) return "@guest";
    return `@${user.username}`;
  }, [user]);

  useEffect(() => {
    void loadThreads();
  }, [loadThreads]);

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    await createThread();
  };

  const handleDeleteThread = async (threadId: number) => {
    await deleteThread(threadId);
  };

  return (
    <div className="min-h-screen bg-[#0f1014] text-[#f5f5f5]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1400px]">
        <LeftSidebar onLogout={() => dispatch(logout())} />

        <main className="min-w-0 flex-1 border-x border-zinc-800">
          <header className="border-b border-zinc-800 px-5 py-4 text-[30px] font-bold leading-none">
            Home
          </header>

          <section className="border-b border-zinc-800 px-5 py-4">
            <form onSubmit={handleCreateThread}>
              <div className="flex gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#f5b5b5] via-[#f3e58a] to-[#8be5d3] text-sm font-bold text-zinc-900">
                  {getInitials(displayName)}
                </div>

                <div className="flex-1">
                  <input
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="What is happening?!"
                    className="w-full border-none bg-transparent text-lg text-zinc-200 placeholder:text-zinc-500 focus:outline-none"
                  />

                  {showImageInput ? (
                    <input
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      placeholder="Paste image URL..."
                      className="mt-3 w-full rounded-lg border border-zinc-700 bg-zinc-900/60 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-[#00c33f] focus:outline-none"
                    />
                  ) : null}

                  <div className="mt-4 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setShowImageInput((prev) => !prev)}
                      className="rounded-full border border-zinc-700 px-3 py-1 text-sm text-zinc-300 transition hover:bg-zinc-800"
                    >
                      {showImageInput ? "Hide Image URL" : "Add Image"}
                    </button>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="rounded-full bg-[#00b733] px-5 py-1.5 text-sm font-bold text-white transition hover:bg-[#00c33f] disabled:opacity-70"
                    >
                      {isSubmitting ? "Posting..." : "Post"}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </section>

          {error ? (
            <Box borderBottom="1px solid" borderColor="red.900" bg="red.950" px={5} py={3}>
              <Text fontSize="sm" color="red.300">
                {error}
              </Text>
            </Box>
          ) : null}

          <section>
            <ThreadList
              threads={threads}
              commentsByThreadId={commentsByThreadId}
              loadingCommentsByThreadId={loadingCommentsByThreadId}
              submittingCommentByThreadId={submittingCommentByThreadId}
              isLoading={isLoading}
              currentUserId={user?.id}
              onLoadComments={loadComments}
              onCreateCommentOrReply={createCommentOrReply}
              onDeleteThread={handleDeleteThread}
            />
          </section>
        </main>

        <aside className="hidden w-[350px] shrink-0 bg-[#111217] px-5 py-6 xl:block">
          <MyProfileCard displayName={displayName} profileHandle={profileHandle} />
          <SuggestedCard users={suggestedUsers} />

          <div className="mt-3 rounded-2xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-sm text-zinc-400">
            Developed by Your Name
            <br />
            Powered by DU DumbWays Indonesia . #1Coding Bootcamp
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Home;
