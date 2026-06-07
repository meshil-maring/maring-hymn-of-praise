import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

type Status = "accepted" | "rejected" | "pending";

type Contribution = {
  id: number;
  song_id: number;
  change_type: string;
  status: Status;
  created_at: string;
  suggested_text: string;
};

const statusStyle: Record<Status, string> = {
  accepted: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-600",
  pending: "bg-yellow-100 text-yellow-700",
};

const BackIcon = () => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const PlusIcon = () => (
  <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const ContributeHistory = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [history, setHistory] = useState<Contribution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    fetch(`https://maring-hymn-of-praise-server.onrender.com/contribute/user/${user.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setHistory(data);
        else setError("Failed to load contributions.");
      })
      .catch(() => setError("Network error."))
      .finally(() => setLoading(false));
  }, [user]);

  const counts = history.reduce(
    (acc, item) => ({ ...acc, [item.status]: acc[item.status] + 1 }),
    { accepted: 0, rejected: 0, pending: 0 } as Record<Status, number>
  );

  return (
    <div className="min-h-screen bg-bg-light flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 bg-bg-white2">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-black/10 transition-colors">
            <BackIcon />
          </button>
          <h1 className="text-sm font-semibold text-primary">My Contributions</h1>
        </div>
        <button
          onClick={() => navigate("/contribute/submit")}
          className="flex items-center gap-1.5 bg-blue-950 text-white text-xs font-semibold px-3 py-2 rounded-xl"
        >
          <PlusIcon />
          Submit
        </button>
      </div>

      <div className="flex flex-col gap-4 px-4 py-5 max-w-lg mx-auto w-full">
        {/* User card */}
        <div className="bg-white rounded-2xl shadow-sm p-4 flex flex-col gap-0.5">
          <p className="text-base font-semibold text-primary">
            {user?.user_metadata?.name ?? "Contributor"}
          </p>
          <p className="text-xs text-gray-400">{user?.email}</p>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-3">
          {(["accepted", "pending", "rejected"] as Status[]).map((s) => (
            <div key={s} className="bg-white rounded-xl shadow-sm p-3 flex flex-col items-center gap-1">
              <span className={`text-lg font-bold ${s === "accepted" ? "text-green-600" : s === "pending" ? "text-yellow-500" : "text-red-500"}`}>
                {counts[s]}
              </span>
              <span className="text-[10px] text-gray-400 tracking-wide capitalize">{s}</span>
            </div>
          ))}
        </div>

        {/* History list */}
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide px-1">History</p>

          {loading && <p className="text-sm text-gray-400 text-center py-6">Loading...</p>}
          {error && <p className="text-sm text-red-400 text-center py-4">{error}</p>}

          {!loading && !error && history.length === 0 && (
            <div className="bg-white rounded-xl shadow-sm px-4 py-8 text-center flex flex-col items-center gap-3">
              <p className="text-sm text-gray-400">No contributions yet.</p>
              <button
                onClick={() => navigate("/contribute/submit")}
                className="text-xs font-semibold text-blue-950 underline underline-offset-2"
              >
                Submit your first contribution
              </button>
            </div>
          )}

          {history.map((item) => (
            <div key={item.id} className="bg-white rounded-xl shadow-sm px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-blue-950 bg-blue-950/8 px-2 py-0.5 rounded flex-none">
                    #{item.song_id}
                  </span>
                  <span className="text-xs text-gray-500 capitalize truncate">{item.change_type.replace(/_/g, " ")}</span>
                </div>
                <span className="text-[10px] text-gray-400">{new Date(item.created_at).toLocaleDateString()}</span>
              </div>
              <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full capitalize flex-none ${statusStyle[item.status]}`}>
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ContributeHistory;
