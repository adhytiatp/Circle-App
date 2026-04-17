import type { ReactNode } from "react";

type AuthCardProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

const AuthCard = ({ title, subtitle, children }: AuthCardProps) => {
  return (
    <div className="auth-shell min-h-screen px-6 py-10">
      <div className="auth-card mx-auto w-full max-w-[460px] rounded-3xl border border-zinc-800/80 bg-[#11131a]/95 p-8 shadow-[0_30px_80px_rgba(0,0,0,0.45)] backdrop-blur">
        <h1 className="mb-2 text-5xl font-bold tracking-tight text-[#00c33f]">{title}</h1>
        <h2 className="mb-7 text-[34px] font-semibold leading-tight text-[#f8fafc]">{subtitle}</h2>
        {children}
      </div>
    </div>
  );
};

export default AuthCard;
