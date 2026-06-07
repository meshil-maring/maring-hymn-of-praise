import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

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
  const [formData, setFormData] = useState({ name: "", email: "" });

  const formHandler = async (e: any) => {
    e.preventDefault();

    if (!validForm) return;

    const res = await fetch(
      "https://maring-hymn-of-praise-server.onrender.com/auth/send-otp",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      }
    );

    const data = await res.json();
    console.log("Server response:", data);
  };

  const [firstTouch, setFirstTouch] = useState({
    username: false,
    email: false,
  });

  const [validForm, setValidForm] = useState(false);

  const inputHandler = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });

    setFirstTouch({
      ...firstTouch,
      [e.target.name === "name" ? "username" : "email"]: true,
    });
  };

  useEffect(() => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isNameValid = formData.name.length >= 3;
    const isEmailValid = emailRegex.test(formData.email);
    setValidForm(isNameValid && isEmailValid);
  }, [formData]);

  return (
    <div className="min-h-screen bg-bg-light flex flex-col">
      {/* header bar */}
      <div className="flex items-center px-4 py-3 bg-bg-white2">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-full hover:bg-black/10 transition-colors"
        >
          <BackIcon />
        </button>
      </div>

      {/* card */}
      <div className="flex flex-1 items-center justify-center px-6">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm p-8 flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold text-primary">
              Create account
            </h1>
            <p className="text-xs text-gray-500">
              Join Maring Hymn of Praise
            </p>
          </div>

          <form className="flex flex-col gap-4" onSubmit={formHandler}>
            {/* username */}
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

            {/* email */}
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

            <Button title="Send OTP" valid={validForm} />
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
