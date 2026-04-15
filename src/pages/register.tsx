import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axiosClient";

const Register = () => {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/auth/register", formData);
      navigate("/login");
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof (err as { response?: { data?: { message?: string } } }).response
          ?.data?.message === "string"
          ? (err as { response?: { data?: { message?: string } } }).response!
              .data!.message!
          : "Terjadi kesalahan saat register";
      setError(message);
    }
  };

  return (
    <div className="auth-shell min-h-screen px-6 py-10">
      <div className="auth-card mx-auto w-full max-w-[460px] rounded-3xl border border-zinc-800/80 bg-[#11131a]/95 p-8 shadow-[0_30px_80px_rgba(0,0,0,0.45)] backdrop-blur">
        <h1 className="text-[#00c33f] text-5xl font-bold mb-2">Stack</h1>
        <h2 className="text-[34px] leading-tight font-semibold text-[#f8fafc] mb-7">
          Create account Stack
        </h2>

        {error ? (
          <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleRegister} className="flex flex-col gap-3">
          <input
            type="text"
            placeholder="Full Name *"
            className="rounded-xl border border-zinc-700 bg-[#0e1117] p-3 text-[#e5e7eb] focus:outline-none focus:border-[#00c33f]"
            value={formData.full_name}
            onChange={(e) =>
              setFormData({ ...formData, full_name: e.target.value })
            }
            required
          />
          <input
            type="email"
            placeholder="Email *"
            className="rounded-xl border border-zinc-700 bg-[#0e1117] p-3 text-[#e5e7eb] focus:outline-none focus:border-[#00c33f]"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            required
          />
          <input
            type="password"
            placeholder="Password *"
            className="rounded-xl border border-zinc-700 bg-[#0e1117] p-3 text-[#e5e7eb] focus:outline-none focus:border-[#00c33f]"
            value={formData.password}
            onChange={(e) =>
              setFormData({ ...formData, password: e.target.value })
            }
            required
          />
          <button className="bg-[#00b733] text-white font-bold py-3 rounded-full mt-2 hover:bg-[#00c33f] transition-all">
            Create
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

export default Register;
