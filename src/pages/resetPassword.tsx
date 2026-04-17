import React, { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axiosClient";
import { AuthAlert, AuthCard } from "../components/auth";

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
    <AuthCard title="Stack" subtitle="Reset password">
      {error ? <AuthAlert type="error" message={error} /> : null}
      {success ? <AuthAlert type="success" message={success} /> : null}

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="password"
          placeholder="New Password *"
          className="rounded-xl border border-zinc-700 bg-[#0e1117] p-3 text-[#e5e7eb] focus:border-[#00c33f] focus:outline-none"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Confirm New Password *"
          className="rounded-xl border border-zinc-700 bg-[#0e1117] p-3 text-[#e5e7eb] focus:border-[#00c33f] focus:outline-none"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />
        <button className="rounded-full bg-[#00b733] py-3 font-bold text-white transition-all hover:bg-[#00c33f]">
          Create New Password
        </button>
      </form>
    </AuthCard>
  );
};

export default ResetPassword;
