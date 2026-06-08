import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const BackIcon = () => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const BlockIcon = () => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
  </svg>
);

const CheckIcon = () => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const XIcon = () => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const ChevronDown = () => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

type Status = "pending" | "accepted" | "rejected";

type Contribution = {
  id: number;
  user: { name: string; email: string; isBlocked: boolean };
  songNumber: number;
  songTitle: string;
  date: string;
  status: Status;
  summary: string;
};

const DUMMY: Contribution[] = [
  { id: 1, user: { name: "James Nampui", email: "james@example.com", isBlocked: false }, songNumber: 23, songTitle: "Nangna Pathingna", date: "2026-06-05", status: "pending", summary: "Fixed spelling in verse 2 line 3" },
  { id: 2, user: { name: "Sara Lhungdim", email: "sara@example.com", isBlocked: false }, songNumber: 45, songTitle: "Dunpuya Laakna", date: "2026-06-04", status: "pending", summary: "Corrected chorus line 1 punctuation" },
  { id: 3, user: { name: "Peter Mate", email: "peter@example.com", isBlocked: false }, songNumber: 12, songTitle: "Pathingna Laa", date: "2026-05-30", status: "accepted", summary: "Updated verse 1 line 2 wording" },
  { id: 4, user: { name: "Mary Thangal", email: "mary@example.com", isBlocked: false }, songNumber: 78, songTitle: "Siamsin Laa", date: "2026-05-28", status: "accepted", summary: "Added missing chorus line" },
  { id: 5, user: { name: "John Lamlun", email: "john@example.com", isBlocked: false }, songNumber: 31, songTitle: "Maring Mathangna", date: "2026-05-20", status: "rejected", summary: "Changed song key from G to C" },
  { id: 6, user: { name: "Ruth Mungsang", email: "ruth@example.com", isBlocked: false }, songNumber: 5, songTitle: "Laak Pathingna", date: "2026-05-15", status: "pending", summary: "Reworded verse 3 entirely" },
  { id: 7, user: { name: "David Nampui", email: "david@example.com", isBlocked: true }, songNumber: 99, songTitle: "Namsang Lam", date: "2026-05-10", status: "rejected", summary: "Replaced verse with different text" },
];

const statusStyle: Record<Status, string> = {
  accepted: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-600",
  pending: "bg-yellow-100 text-yellow-700",
};

type Tab = "all" | Status;

const AdminContributions = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<Contribution[]>(DUMMY);
  const [tab, setTab] = useState<Tab>("all");
  const [expanded, setExpanded] = useState<number | null>(null);
  const [confirmBlock, setConfirmBlock] = useState<number | null>(null);

  useEffect(() => {
    if (!sessionStorage.getItem("admin_session")) {
      navigate("/admin/login", { replace: true });
    }
  }, [navigate]);

  const setStatus = (id: number, status: Status) => {
    setItems((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    setExpanded(null);
  };

  const toggleBlock = (id: number) => {
    setItems((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, user: { ...c.user, isBlocked: !c.user.isBlocked } } : c
      )
    );
    setConfirmBlock(null);
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "accepted", label: "Accepted" },
    { key: "rejected", label: "Rejected" },
  ];

  const counts: Record<Tab, number> = {
    all: items.length,
    pending: items.filter((c) => c.status === "pending").length,
    accepted: items.filter((c) => c.status === "accepted").length,
    rejected: items.filter((c) => c.status === "rejected").length,
  };

  const filtered = tab === "all" ? items : items.filter((c) => c.status === tab);

  return (
    <div className="min-h-screen bg-bg-light flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-bg-white2">
        <button
          onClick={() => navigate("/admin")}
          className="p-2 rounded-full hover:bg-black/10 transition-colors"
        >
          <BackIcon />
        </button>
        <h1 className="text-sm font-semibold text-primary">Contributions</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-4 py-3 bg-white border-b border-gray-100 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              tab === t.key
                ? "bg-blue-950 text-white"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200"
            }`}
          >
            {t.label}
            <span
              className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                tab === t.key ? "bg-white/20 text-white" : "bg-gray-200 text-gray-500"
              }`}
            >
              {counts[t.key]}
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2 px-4 py-4 max-w-lg mx-auto w-full">
        {filtered.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm px-4 py-8 text-center">
            <p className="text-sm text-gray-400">No {tab === "all" ? "" : tab} contributions</p>
          </div>
        )}

        {filtered.map((item) => {
          const isExpanded = expanded === item.id;

          return (
            <div key={item.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
              {/* Row */}
              <button
                onClick={() => setExpanded(isExpanded ? null : item.id)}
                className="w-full px-4 py-3 flex items-start justify-between text-left hover:bg-gray-50 transition-colors"
              >
                <div className="flex flex-col gap-1 flex-1 min-w-0">
                  {/* User + blocked badge */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-semibold text-primary truncate">
                      {item.user.name}
                    </span>
                    {item.user.isBlocked && (
                      <span className="text-[9px] font-bold bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full uppercase tracking-wide">
                        Blocked
                      </span>
                    )}
                  </div>
                  {/* Song info */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-blue-950 bg-blue-950/8 px-1.5 py-0.5 rounded">
                      #{item.songNumber}
                    </span>
                    <span className="text-xs text-gray-600 truncate">{item.songTitle}</span>
                  </div>
                  <span className="text-[10px] text-gray-400">{item.date}</span>
                </div>

                <div className="flex items-center gap-2 flex-none ml-3">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${statusStyle[item.status]}`}>
                    {item.status}
                  </span>
                  <span className={`transition-transform duration-200 text-gray-400 ${isExpanded ? "rotate-180" : ""}`}>
                    <ChevronDown />
                  </span>
                </div>
              </button>

              {/* Expanded detail */}
              {isExpanded && (
                <div className="border-t border-gray-100 px-4 py-3 flex flex-col gap-3">
                  {/* Contributor email */}
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase tracking-wide font-medium mb-0.5">Contributor</p>
                    <p className="text-xs text-gray-600">{item.user.email}</p>
                  </div>

                  {/* Change summary */}
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase tracking-wide font-medium mb-0.5">Change</p>
                    <p className="text-xs text-gray-700">{item.summary}</p>
                  </div>

                  {/* Actions */}
                  {item.status === "pending" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => setStatus(item.id, "accepted")}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-green-500 text-white text-xs font-semibold hover:bg-green-600 transition-colors"
                      >
                        <CheckIcon />
                        Accept
                      </button>
                      <button
                        onClick={() => setStatus(item.id, "rejected")}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-red-100 text-red-600 text-xs font-semibold hover:bg-red-200 transition-colors"
                      >
                        <XIcon />
                        Reject
                      </button>
                    </div>
                  )}

                  {/* Re-open if already decided */}
                  {item.status !== "pending" && (
                    <button
                      onClick={() => setStatus(item.id, "pending")}
                      className="py-2 rounded-lg bg-gray-100 text-gray-600 text-xs font-semibold hover:bg-gray-200 transition-colors"
                    >
                      Move back to Pending
                    </button>
                  )}

                  {/* Block / Unblock */}
                  {confirmBlock === item.id ? (
                    <div className="flex flex-col gap-2 bg-red-50 rounded-xl p-3">
                      <p className="text-xs text-red-700 font-medium">
                        {item.user.isBlocked
                          ? `Unblock ${item.user.name}? They will be able to contribute again.`
                          : `Block ${item.user.name}? They won't be able to submit contributions.`}
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => toggleBlock(item.id)}
                          className="flex-1 py-1.5 rounded-lg bg-red-500 text-white text-xs font-semibold hover:bg-red-600 transition-colors"
                        >
                          {item.user.isBlocked ? "Yes, Unblock" : "Yes, Block"}
                        </button>
                        <button
                          onClick={() => setConfirmBlock(null)}
                          className="flex-1 py-1.5 rounded-lg bg-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-300 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmBlock(item.id)}
                      className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                        item.user.isBlocked
                          ? "bg-gray-100 text-gray-600 hover:bg-gray-200"
                          : "bg-red-50 text-red-500 hover:bg-red-100"
                      }`}
                    >
                      <BlockIcon />
                      {item.user.isBlocked ? "Unblock User" : "Block User"}
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminContributions;
