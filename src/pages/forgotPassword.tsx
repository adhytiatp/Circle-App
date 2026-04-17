import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axiosClient";
import { AuthAlert, AuthCard } from "../components/auth";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const response = await api.post("/auth/forgot-password", { email });
      const token = response.data.resetToken as string;

      setSuccess("Instruksi reset berhasil dibuat");
      navigate(`/reset-password?token=${encodeURIComponent(token)}`);
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof (err as { response?: { data?: { message?: string } } }).response
          ?.data?.message === "string"
          ? (err as { response?: { data?: { message?: string } } }).response!
              .data!.message!
          : "Terjadi kesalahan saat mengirim instruksi";
      setError(message);
    }
  };

  return (
    <AuthCard title="Stack" subtitle="Forgot password">
      {error ? <AuthAlert type="error" message={error} /> : null}
      {success ? <AuthAlert type="success" message={success} /> : null}

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="email"
          placeholder="Email *"
          className="rounded-xl border border-zinc-700 bg-[#0e1117] p-3 text-[#e5e7eb] focus:border-[#00c33f] focus:outline-none"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <button className="rounded-full bg-[#00b733] py-3 font-bold text-white transition-all hover:bg-[#00c33f]">
          Send Instruction
        </button>
      </form>

      <p className="mt-5 text-sm text-zinc-400">
        Already have account?{" "}
        <Link to="/login" className="font-semibold text-[#00c33f]">
          Login
        </Link>
      </p>
    </AuthCard>
  );
};

export default ForgotPassword;
