import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axiosClient";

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
    <div className="min-h-screen bg-[#15171c] text-white flex flex-col justify-center items-center px-6">
      <div className="w-full max-w-[430px]">
        <h1 className="text-[#00c33f] text-6xl font-bold mb-3">circle</h1>
        <h2 className="text-4xl leading-tight font-semibold mb-7">Forgot password</h2>

        {error ? <div className="text-red-400 mb-4 text-sm">{error}</div> : null}
        {success ? <div className="text-green-400 mb-4 text-sm">{success}</div> : null}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="email"
            placeholder="Email *"
            className="bg-transparent border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-[#00c33f]"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button className="bg-[#00b733] text-white font-bold py-3 rounded-full hover:bg-[#00c33f] transition-all">
            Send Instruction
          </button>
        </form>

        <p className="mt-5 text-sm text-zinc-400">
          Already have account?{" "}
          <Link to="/login" className="text-[#00c33f] font-semibold">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
