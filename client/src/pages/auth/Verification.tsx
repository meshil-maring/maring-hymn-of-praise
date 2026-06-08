import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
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

const Verification = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { verifyOtp, sendOtp } = useAuth();

  const email = (location.state as { email: string })?.email ?? "";

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);

  const formHandler = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) return;

    setLoading(true);
    const { error } = await verifyOtp(email, otp);
    setLoading(false);

    if (error) {
      setError("Invalid or expired code. Please try again.");
      return;
    }

    navigate(-2);
  };

  const resendHandler = async () => {
    setResending(true);
    await sendOtp(email);
    setResending(false);
    setResent(true);
    setTimeout(() => setResent(false), 5000);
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
              Enter verification code
            </h1>
            <p className="text-xs text-gray-500">
              We sent a 6-digit code to{" "}
              <span className="font-medium text-gray-700">{email}</span>
            </p>
          </div>

          <form className="flex flex-col gap-4" onSubmit={formHandler}>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-600">
                Verification code
              </label>
              <input
                onChange={(e) => {
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                  setError("");
                }}
                className="bg-bg-white2 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-950/30 transition tracking-widest text-center text-lg font-semibold"
                value={otp}
                type="text"
                inputMode="numeric"
                placeholder="000000"
                maxLength={6}
              />
            </div>

            {error && (
              <span className="text-[11px] text-red-500 text-center">
                {error}
              </span>
            )}

            {resent && (
              <span className="text-[11px] text-green-600 text-center">
                Code resent successfully
              </span>
            )}

            <button
              type="submit"
              disabled={otp.length !== 6 || loading}
              className={`p-3 text-center w-full rounded-sm font-medium text-sm transition-colors ${
                otp.length === 6 && !loading
                  ? "bg-blue-950 text-white hover:bg-blue-900"
                  : "bg-blue-950/30 text-white cursor-not-allowed"
              }`}
            >
              {loading ? "Verifying..." : "Verify"}
            </button>
          </form>

          <p className="text-xs text-center text-gray-500">
            Didn't receive a code?{" "}
            <button
              onClick={resendHandler}
              disabled={resending}
              className="text-blue-950 font-medium hover:underline disabled:opacity-50"
            >
              {resending ? "Resending..." : "Resend code"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Verification;
