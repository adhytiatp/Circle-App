import React, { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axiosClient";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const tokenFromQuery = useMemo(() => searchParams.get("token") || "", [searchParams]);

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
    <div className="min-h-screen bg-[#15171c] text-white flex flex-col justify-center items-center px-6">
      <div className="w-full max-w-[430px]">
        <h1 className="text-[#00c33f] text-6xl font-bold mb-3">circle</h1>
        <h2 className="text-4xl leading-tight font-semibold mb-7">Reset password</h2>

        {error ? <div className="text-red-400 mb-4 text-sm">{error}</div> : null}
        {success ? <div className="text-green-400 mb-4 text-sm">{success}</div> : null}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="password"
            placeholder="New Password *"
            className="bg-transparent border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-[#00c33f]"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Confirm New Password *"
            className="bg-transparent border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-[#00c33f]"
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
