import { Navigate, Route, Routes } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import Login from "./pages/login";
import Register from "./pages/register";
import ForgotPassword from "./pages/forgotPassword";
import ResetPassword from "./pages/resetPassword";
import Home from "./pages/home";
import ThreadDetail from "./pages/threadDetail";
import ProfilePage from "./pages/profile";
import FollowsPage from "./pages/follows";
import SearchPage from "./pages/search";
import type { RootState } from "./store";
import { updateProfile } from "./store/profileSlice";

type FollowChangedEvent = {
  event?: string;
  data?: {
    action?: "follow" | "unfollow";
    followerId?: number;
    followingId?: number;
    followerFollowersCount?: number;
    followerFollowingCount?: number;
    followingFollowersCount?: number;
    followingFollowingCount?: number;
  };
};

function App() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated,
  );
  const authUserId = useSelector((state: RootState) => state.auth.user?.id);

  useEffect(() => {
    if (!isAuthenticated || !authUserId) {
      return;
    }
    // websocket realtime

    const apiBase = import.meta.env.VITE_API_BASE_URL;
    const wsFromEnv = import.meta.env.VITE_WS_BASE_URL;

    let wsUrl = import.meta.env.DEV
      ? "ws://localhost:5000/ws"
      : `${window.location.protocol === "https:" ? "wss" : "ws"}://${window.location.host}/ws`;

    if (wsFromEnv) {
      wsUrl = `${wsFromEnv.replace(/\/$/, "")}/ws`;
    } else if (apiBase && /^https?:\/\//.test(apiBase)) {
      wsUrl = `${apiBase
        .replace(/\/api\/?$/, "")
        .replace(/^http/, "ws")
        .replace(/\/$/, "")}/ws`;
    }

    let socket: WebSocket | null = null;
    let isCancelled = false;

    const connectTimer = window.setTimeout(() => {
      if (isCancelled) {
        return;
      }

      socket = new WebSocket(wsUrl);
      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data) as FollowChangedEvent;
          if (payload.event !== "user.follow.changed" || !payload.data) {
            return;
          }

          if (payload.data.followerId === authUserId) {
            dispatch(
              updateProfile({
                followers: payload.data.followerFollowersCount ?? 0,
                following: payload.data.followerFollowingCount ?? 0,
              }),
            );
            return;
          }

          if (payload.data.followingId === authUserId) {
            dispatch(
              updateProfile({
                followers: payload.data.followingFollowersCount ?? 0,
                following: payload.data.followingFollowingCount ?? 0,
              }),
            );
          }
        } catch {
          // Ignore invalid websocket payload.
        }
      };
    }, 0);

    return () => {
      isCancelled = true;
      window.clearTimeout(connectTimer);
      if (!socket) {
        return;
      }

      socket.onopen = null;
      socket.onmessage = null;
      socket.onerror = null;
      socket.onclose = null;

      if (
        socket.readyState === WebSocket.OPEN ||
        socket.readyState === WebSocket.CONNECTING
      ) {
        socket.close();
      }
    };
  }, [authUserId, dispatch, isAuthenticated]);

  return (
    <Routes>
      {/* // postingan */}
      <Route
        path="/"
        element={isAuthenticated ? <Home /> : <Navigate to="/login" replace />}
      />
      {/* // thread */}
      <Route
        path="/threads/:threadId"
        element={
          isAuthenticated ? <ThreadDetail /> : <Navigate to="/login" replace />
        }
      />
      {/* // my profile */}
      <Route
        path="/profile"
        element={
          isAuthenticated ? <ProfilePage /> : <Navigate to="/login" replace />
        }
      />
      {/* // profile */}
      <Route
        path="/profile/:username"
        element={
          isAuthenticated ? <ProfilePage /> : <Navigate to="/login" replace />
        }
      />
      {/* // followers */}
      <Route
        path="/follows"
        element={
          isAuthenticated ? <FollowsPage /> : <Navigate to="/login" replace />
        }
      />
      <Route
        path="/follows/:username"
        element={
          isAuthenticated ? <FollowsPage /> : <Navigate to="/login" replace />
        }
      />
      <Route
        path="/search"
        element={
          isAuthenticated ? <SearchPage /> : <Navigate to="/login" replace />
        }
      />
      {/* // login */}
      <Route path="/login" element={<Login />} />
      {/* // register */}
      <Route path="/register" element={<Register />} />
      {/* // forgot password */}
      <Route path="/forgot-password" element={<ForgotPassword />} />
      {/* // reset password */}
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
