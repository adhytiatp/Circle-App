import React, { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axiosClient";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const tokenFromQuery = useMemo(
    () => searchParams.get("token") || "",
    [searchParams],
  );

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!tokenFromQuery) {
      setError("Token reset tidak ditemukan");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Konfirmasi password tidak sama");
      return;
    }

    try {
      await api.post("/auth/reset-password", {
        token: tokenFromQuery,
        newPassword,
      });

      setSuccess("Password berhasil diperbarui, silakan login");
      setTimeout(() => navigate("/login"), 1000);
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof (err as { response?: { data?: { message?: string } } }).response
          ?.data?.message === "string"
          ? (err as { response?: { data?: { message?: string } } }).response!
              .data!.message!
          : "Terjadi kesalahan saat reset password";
      setError(message);
    }
  };

  return (
    <div className="auth-shell min-h-screen px-6 py-10">
      <div className="auth-card mx-auto w-full max-w-[460px] rounded-3xl border border-zinc-800/80 bg-[#11131a]/95 p-8 shadow-[0_30px_80px_rgba(0,0,0,0.45)] backdrop-blur">
        <h1 className="text-[#00c33f] text-5xl font-bold mb-2">Stack</h1>
        <h2 className="text-[34px] leading-tight font-semibold text-[#f8fafc] mb-7">
          Reset password
        </h2>

        {error ? (
          <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </div>
        ) : null}
        {success ? (
          <div className="mb-4 rounded-xl border border-green-500/40 bg-green-500/10 px-3 py-2 text-sm text-green-300">
            {success}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="password"
            placeholder="New Password *"
            className="rounded-xl border border-zinc-700 bg-[#0e1117] p-3 text-[#e5e7eb] focus:outline-none focus:border-[#00c33f]"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Confirm New Password *"
            className="rounded-xl border border-zinc-700 bg-[#0e1117] p-3 text-[#e5e7eb] focus:outline-none focus:border-[#00c33f]"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <button className="bg-[#00b733] text-white font-bold py-3 rounded-full hover:bg-[#00c33f] transition-all">
            Create New Password
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
