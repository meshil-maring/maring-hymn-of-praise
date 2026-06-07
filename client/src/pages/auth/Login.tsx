import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const BackIcon = () => (
  <svg
    width={20}
    height={20}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const Login = () => {
  const navigate = useNavigate();
  const { sendOtp } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const formHandler = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    setLoading(true);
    const { error } = await sendOtp(email);
    setLoading(false);

    if (error) {
      setError(error);
      return;
    }

    navigate("/verification", { state: { email } });
  };

  return (
    <div className="min-h-screen bg-bg-light flex flex-col">
      <div className="flex items-center px-4 py-3 bg-bg-white2">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-full hover:bg-black/10 transition-colors"
        >
          <BackIcon />
        </button>
      </div>

      <div className="flex flex-1 items-center justify-center px-6">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm p-8 flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold text-primary">Welcome back</h1>
            <p className="text-xs text-gray-500">
              Enter your email to receive a login code
            </p>
          </div>

          <form className="flex flex-col gap-4" onSubmit={formHandler}>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-600">Email</label>
              <input
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                className="bg-bg-white2 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-950/30 transition"
                value={email}
                type="email"
                placeholder="Enter your email"
              />
            </div>

            {error && (
              <span className="text-[11px] text-red-500 text-center">
                {error}
              </span>
            )}

            <button
              type="submit"
              disabled={!isValid || loading}
              className={`p-3 text-center w-full rounded-sm font-medium text-sm transition-colors ${
                isValid && !loading
                  ? "bg-blue-950 text-white hover:bg-blue-900"
                  : "bg-blue-950/30 text-white cursor-not-allowed"
              }`}
            >
              {loading ? "Sending..." : "Send Login Code"}
            </button>
          </form>

          <p className="text-xs text-center text-gray-500">
            Don't have an account?{" "}
            <button
              onClick={() => navigate("/signup")}
              className="text-blue-950 font-medium hover:underline"
            >
              Sign up
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
