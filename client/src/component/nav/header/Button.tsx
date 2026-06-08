import { useNavigate } from "react-router-dom";

const Button = ({
  title,
  url,
  variant = "primary",
}: {
  title: string;
  url: string;
  variant?: "primary" | "outline";
}) => {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate(`${url}`)}
      className={`p-3 text-center w-full rounded-sm font-medium text-sm transition-colors ${
        variant === "outline"
          ? "border border-blue-950 text-blue-950 hover:bg-blue-950/5"
          : "bg-blue-950 text-white hover:bg-blue-900"
      }`}
    >
      {title}
    </button>
  );
};

export default Button;
