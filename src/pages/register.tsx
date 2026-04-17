import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axiosClient";
import { AuthAlert, AuthCard } from "../components/auth";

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
    <AuthCard title="Stack" subtitle="Create account Stack">
      {error ? <AuthAlert type="error" message={error} /> : null}

      <form onSubmit={handleRegister} className="flex flex-col gap-3">
        <input
          type="text"
          placeholder="Full Name *"
          className="rounded-xl border border-zinc-700 bg-[#0e1117] p-3 text-[#e5e7eb] focus:border-[#00c33f] focus:outline-none"
          value={formData.full_name}
          onChange={(e) =>
            setFormData({ ...formData, full_name: e.target.value })
          }
          required
        />
        <input
          type="email"
          placeholder="Email *"
          className="rounded-xl border border-zinc-700 bg-[#0e1117] p-3 text-[#e5e7eb] focus:border-[#00c33f] focus:outline-none"
          value={formData.email}
          onChange={(e) =>
            setFormData({ ...formData, email: e.target.value })
          }
          required
        />
        <input
          type="password"
          placeholder="Password *"
          className="rounded-xl border border-zinc-700 bg-[#0e1117] p-3 text-[#e5e7eb] focus:border-[#00c33f] focus:outline-none"
          value={formData.password}
          onChange={(e) =>
            setFormData({ ...formData, password: e.target.value })
          }
          required
        />
        <button className="mt-2 rounded-full bg-[#00b733] py-3 font-bold text-white transition-all hover:bg-[#00c33f]">
          Create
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

export default Register;
