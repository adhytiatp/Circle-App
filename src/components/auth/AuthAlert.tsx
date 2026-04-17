type AuthAlertProps = {
  type: "error" | "success";
  message: string;
};

const AuthAlert = ({ type, message }: AuthAlertProps) => {
  const className =
    type === "error"
      ? "mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300"
      : "mb-4 rounded-xl border border-green-500/40 bg-green-500/10 px-3 py-2 text-sm text-green-300";

  return <div className={className}>{message}</div>;
};

export default AuthAlert;
