import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const BackIcon = () => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

type ChangeType = "lyrics" | "spelling" | "key" | "other";

const CHANGE_TYPES: { value: ChangeType; label: string }[] = [
  { value: "lyrics", label: "Lyrics correction" },
  { value: "spelling", label: "Spelling / punctuation" },
  { value: "key", label: "Song key" },
  { value: "other", label: "Other" },
];

const ContributeSubmit = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const [songId, setSongId] = useState(searchParams.get("songId") || "");
  const changeTypeParam = searchParams.get("changeType");
  const initialChangeType: ChangeType =
    changeTypeParam && CHANGE_TYPES.some((item) => item.value === changeTypeParam)
      ? (changeTypeParam as ChangeType)
      : "lyrics";
  const [changeType, setChangeType] = useState<ChangeType>(initialChangeType);
  const [originalText, setOriginalText] = useState(searchParams.get("originalText") || "");
  const [suggestedText, setSuggestedText] = useState(searchParams.get("suggestedText") || "");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  if (!user) {
    return (
      <div className="min-h-screen bg-bg-light flex flex-col items-center justify-center gap-4 px-6">
        <p className="text-sm text-gray-500 text-center">You need to be logged in to submit a contribution.</p>
        <button
          onClick={() => navigate("/login")}
          className="bg-blue-950 text-white text-sm px-6 py-2.5 rounded-xl"
        >
          Sign In
        </button>
      </div>
    );
  }

  const isValid = songId.trim() !== "" && suggestedText.trim() !== "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${import.meta.env.VITE_SERVER_URL}/contribute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          userEmail: user.email,
          userName: user.user_metadata?.name ?? user.email,
          songId: Number(songId),
          changeType,
          originalText,
          suggestedText,
          notes,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Submission failed. Please try again.");
      } else {
        setSuccess(true);
      }
    } catch {
      setError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-bg-light flex flex-col items-center justify-center gap-4 px-6">
        <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
          <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <div className="text-center">
          <p className="font-semibold text-primary text-base">Contribution submitted!</p>
          <p className="text-xs text-gray-400 mt-1">Our team will review it soon.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => navigate(-1)} className="px-5 py-2 text-sm rounded-xl bg-gray-100 text-gray-600">
            Go back
          </button>
          <button onClick={() => navigate("/contribute")} className="px-5 py-2 text-sm rounded-xl bg-blue-950 text-white">
            My contributions
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-light flex flex-col">
      <div className="flex items-center px-4 py-3 bg-bg-white2">
        <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-black/10 transition-colors">
          <BackIcon />
        </button>
        <h1 className="text-sm font-semibold text-primary ml-2">Submit Contribution</h1>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-4 py-5 max-w-lg mx-auto w-full">
        {/* Song number */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-600">Song Number *</label>
          <input
            type="number"
            min={1}
            max={500}
            value={songId}
            onChange={(e) => setSongId(e.target.value)}
            placeholder="e.g. 23"
            className="bg-white rounded-xl px-4 py-3 text-sm shadow-sm outline-none focus:ring-2 focus:ring-blue-950/30"
          />
        </div>

        {/* Change type */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-600">Type of Change</label>
          <div className="grid grid-cols-2 gap-2">
            {CHANGE_TYPES.map((ct) => (
              <button
                key={ct.value}
                type="button"
                onClick={() => setChangeType(ct.value)}
                className={`py-2.5 px-3 rounded-xl text-xs font-medium text-left transition-colors ${
                  changeType === ct.value
                    ? "bg-blue-950 text-white"
                    : "bg-white text-gray-600 shadow-sm hover:bg-gray-50"
                }`}
              >
                {ct.label}
              </button>
            ))}
          </div>
        </div>

        {/* Original text */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-600">Original Text (optional)</label>
          <textarea
            value={originalText}
            onChange={(e) => setOriginalText(e.target.value)}
            placeholder="Paste the current text you're correcting..."
            rows={3}
            className="bg-white rounded-xl px-4 py-3 text-sm shadow-sm outline-none focus:ring-2 focus:ring-blue-950/30 resize-none"
          />
        </div>

        {/* Suggested text */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-600">Suggested Text *</label>
          <textarea
            value={suggestedText}
            onChange={(e) => setSuggestedText(e.target.value)}
            placeholder="Enter the correct text..."
            rows={3}
            className="bg-white rounded-xl px-4 py-3 text-sm shadow-sm outline-none focus:ring-2 focus:ring-blue-950/30 resize-none"
          />
        </div>

        {/* Notes */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-600">Additional Notes (optional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any context or references..."
            rows={2}
            className="bg-white rounded-xl px-4 py-3 text-sm shadow-sm outline-none focus:ring-2 focus:ring-blue-950/30 resize-none"
          />
        </div>

        {error && <p className="text-xs text-red-500 text-center">{error}</p>}

        <button
          type="submit"
          disabled={!isValid || loading}
          className={`py-3 rounded-xl text-sm font-semibold transition-colors ${
            isValid && !loading
              ? "bg-blue-950 text-white"
              : "bg-blue-950/30 text-white cursor-not-allowed"
          }`}
        >
          {loading ? "Submitting..." : "Submit Contribution"}
        </button>
      </form>
    </div>
  );
};

export default ContributeSubmit;
