import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import Button from "./component/Button";
import Label from "./component/Label";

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

const Signup = () => {
  const navigate = useNavigate();
  const { sendOtp } = useAuth();
  const [formData, setFormData] = useState({ name: "", email: "" });
  const [firstTouch, setFirstTouch] = useState({ username: false, email: false });
  const [validForm, setValidForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const inputHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFirstTouch({
      ...firstTouch,
      [e.target.name === "name" ? "username" : "email"]: true,
    });
    setError("");
  };

  useEffect(() => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    setValidForm(formData.name.length >= 3 && emailRegex.test(formData.email));
  }, [formData]);

  const formHandler = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validForm) return;

    setLoading(true);
    const { error } = await sendOtp(formData.email, formData.name);
    setLoading(false);

    if (error) {
      setError(error);
      return;
    }

    navigate("/verification", { state: { email: formData.email } });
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
            <h1 className="text-xl font-semibold text-primary">
              Create account
            </h1>
            <p className="text-xs text-gray-500">Join Maring Hymn of Praise</p>
          </div>

          <form className="flex flex-col gap-4" onSubmit={formHandler}>
            <div className="flex flex-col gap-1">
              <Label title="User name" />
              <input
                onChange={inputHandler}
                className="bg-bg-white2 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-950/30 transition"
                value={formData.name}
                type="text"
                name="name"
                placeholder="Enter your name"
              />
              {firstTouch.username && formData.name.length < 3 && (
                <span className="text-[10px] text-red-500">
                  Username must have at least 3 characters
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <Label title="Email" />
              <input
                onChange={inputHandler}
                className="bg-bg-white2 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-950/30 transition"
                value={formData.email}
                type="email"
                name="email"
                placeholder="Enter your email"
              />
              {firstTouch.email &&
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email) && (
                  <span className="text-[10px] text-red-500">
                    Please enter a valid email
                  </span>
                )}
            </div>

            {error && (
              <span className="text-[11px] text-red-500 text-center">
                {error}
              </span>
            )}

            <Button title={loading ? "Sending..." : "Send OTP"} valid={validForm && !loading} />
          </form>

          <p className="text-xs text-center text-gray-500">
            Already have an account?{" "}
            <button
              onClick={() => navigate("/login")}
              className="text-blue-950 font-medium hover:underline"
            >
              Log in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
