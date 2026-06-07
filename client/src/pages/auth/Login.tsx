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
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [touched, setTouched] = useState({ email: false, password: false });

  const inputHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setTouched({ ...touched, [e.target.name]: true });
    setError("");
  };

  const formHandler = (e: React.FormEvent) => {
    e.preventDefault();
    const success = login(formData.email, formData.password);
    if (success) {
      navigate(-1);
    } else {
      setError("Invalid email or password.");
    }
  };

  const isValid = formData.email.length > 0 && formData.password.length > 0;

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
            <p className="text-xs text-gray-500">Log in to your account</p>
          </div>

          <form className="flex flex-col gap-4" onSubmit={formHandler}>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-600">Email</label>
              <input
                onChange={inputHandler}
                className="bg-bg-white2 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-950/30 transition"
                value={formData.email}
                type="email"
                name="email"
                placeholder="Enter your email"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-600">Password</label>
              <input
                onChange={inputHandler}
                className="bg-bg-white2 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-950/30 transition"
                value={formData.password}
                type="password"
                name="password"
                placeholder="Enter your password"
              />
            </div>

            {error && (
              <span className="text-[11px] text-red-500 text-center">{error}</span>
            )}

            <button
              type="submit"
              disabled={!isValid}
              className={`p-3 text-center w-full rounded-sm font-medium text-sm transition-colors ${
                isValid
                  ? "bg-blue-950 text-white hover:bg-blue-900"
                  : "bg-blue-950/30 text-white cursor-not-allowed"
              }`}
            >
              Log in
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
