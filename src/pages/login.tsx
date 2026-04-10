import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setLogin } from "../store/authSlice";
import api from "../api/axiosClient";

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

      dispatch(
        setLogin({
          user: response.data.user,
          token: response.data.token,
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
    <div className="min-h-screen bg-[#15171c] text-white flex flex-col justify-center items-center font-sans px-6">
      <div className="w-full max-w-[430px]">
        <h1 className="text-[#00c33f] text-6xl font-bold tracking-tight mb-3">
          circle
        </h1>

        <h2 className="text-4xl leading-tight font-semibold mb-7">Login to Circle</h2>

        {error ? <div className="text-red-400 mb-4 text-sm">{error}</div> : null}

        <form onSubmit={handleLogin} className="flex flex-col gap-3">
          <input
            type="text"
            className="w-full bg-transparent border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00c33f] transition-colors"
            placeholder="Email/Username *"
            value={emailOrUsername}
            onChange={(e) => setEmailOrUsername(e.target.value)}
            required
          />

          <input
            type="password"
            className="w-full bg-transparent border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00c33f] transition-colors"
            placeholder="Password *"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div className="text-right">
            <Link
              to="/forgot-password"
              className="text-sm text-zinc-300 hover:text-white transition-colors"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            className="w-full bg-[#00b733] hover:bg-[#00c33f] text-white font-bold py-3 rounded-full mt-1 transition-colors"
          >
            Login
          </button>
        </form>

        <div className="mt-5 text-sm text-zinc-400">
          Don&apos;t have an account yet?{" "}
          <Link to="/register" className="text-[#00c33f] hover:underline font-semibold">
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
