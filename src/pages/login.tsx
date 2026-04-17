import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setLogin } from "../store/authSlice";
import { setProfile } from "../store/profileSlice";
import api from "../api/axiosClient";
import { AuthAlert, AuthCard } from "../components/auth";

const Login = () => {
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Form handling login: prevent reload, validasi sederhana, lalu submit ke API.
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const response = await api.post("/auth/login", {
        email: emailOrUsername,
        password,
      });
      const joinedAt =
        response.data.user.created_at ?? response.data.user.createdAt ?? null;
      const normalizedUser = {
        ...response.data.user,
        created_at: joinedAt,
      };

      dispatch(
        setLogin({
          user: normalizedUser,
          token: response.data.token,
        }),
      );
      dispatch(
        setProfile({
          id: normalizedUser.id,
          username: normalizedUser.username,
          email: normalizedUser.email,
          full_name: normalizedUser.full_name,
          bio: normalizedUser.bio ?? null,
          following: 0,
          followers: 0,
          joined_at: joinedAt,
          photo_profile: normalizedUser.photo_profile ?? null,
          background_photo: normalizedUser.background_photo ?? null,
        }),
      );

      navigate("/");
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof (err as { response?: { data?: { message?: string } } }).response
          ?.data?.message === "string"
          ? (err as { response?: { data?: { message?: string } } }).response!
              .data!.message!
          : "Terjadi kesalahan saat login";

      setError(message);
    }
  };

  return (
    <AuthCard title="Stack" subtitle="Login to Stack">
      {error ? <AuthAlert type="error" message={error} /> : null}

      <form onSubmit={handleLogin} className="flex flex-col gap-3">
        <input
          type="text"
          className="w-full rounded-xl border border-zinc-700 bg-[#0e1117] px-4 py-3 text-[#e5e7eb] transition-colors focus:border-[#00c33f] focus:outline-none"
          placeholder="Email/Username *"
          value={emailOrUsername}
          onChange={(e) => setEmailOrUsername(e.target.value)}
          required
        />

        <input
          type="password"
          className="w-full rounded-xl border border-zinc-700 bg-[#0e1117] px-4 py-3 text-[#e5e7eb] transition-colors focus:border-[#00c33f] focus:outline-none"
          placeholder="Password *"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <div className="text-right">
          <Link
            to="/forgot-password"
            className="text-sm text-zinc-300 transition-colors hover:text-zinc-100">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          className="mt-1 w-full rounded-full bg-[#00b733] py-3 font-bold text-white transition-colors hover:bg-[#00c33f]">
          Login
        </button>
      </form>

      <div className="mt-5 text-sm text-zinc-400">
        Don&apos;t have an account yet?{" "}
        <Link to="/register" className="font-semibold text-[#00c33f] hover:underline">
          Create account
        </Link>
      </div>
    </AuthCard>
  );
};

export default Login;
