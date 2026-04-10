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
    <div className="min-h-screen bg-[#15171c] text-white flex flex-col justify-center items-center px-6">
      <div className="w-full max-w-[430px]">
        <h1 className="text-[#00c33f] text-6xl font-bold mb-3">circle</h1>
        <h2 className="text-4xl leading-tight font-semibold mb-7">Create account Circle</h2>

        {error ? <div className="text-red-400 mb-4 text-sm">{error}</div> : null}

        <form onSubmit={handleRegister} className="flex flex-col gap-3">
          <input
            type="text"
            placeholder="Full Name *"
            className="bg-transparent border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-[#00c33f]"
            value={formData.full_name}
            onChange={(e) =>
              setFormData({ ...formData, full_name: e.target.value })
            }
            required
          />
          <input
            type="email"
            placeholder="Email *"
            className="bg-transparent border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-[#00c33f]"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            required
          />
          <input
            type="password"
            placeholder="Password *"
            className="bg-transparent border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-[#00c33f]"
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
