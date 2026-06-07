import { useNavigate } from "react-router-dom";

const TOP_CONTRIBUTORS = [
  { name: "Peter Mate",    count: 14, joined: "Jan 2025" },
  { name: "Mary Thangal",  count: 11, joined: "Feb 2025" },
  { name: "James Nampui",  count: 9,  joined: "Mar 2025" },
  { name: "Sara Lhungdim", count: 7,  joined: "Apr 2025" },
  { name: "Ruth Mungsang", count: 5,  joined: "May 2025" },
  { name: "David Zimik",   count: 4,  joined: "May 2025" },
  { name: "Grace Anal",    count: 3,  joined: "Jun 2025" },
];

const AVATAR_COLORS = [
  "bg-amber-100 text-amber-700",
  "bg-slate-100 text-slate-600",
  "bg-orange-100 text-orange-700",
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-pink-100 text-pink-700",
  "bg-violet-100 text-violet-700",
];

const RANK_STYLES = [
  { ring: "ring-amber-400", text: "text-amber-500",  bg: "bg-amber-50" },
  { ring: "ring-slate-400", text: "text-slate-400",  bg: "bg-slate-50" },
  { ring: "ring-orange-400",text: "text-orange-500", bg: "bg-orange-50" },
  { ring: "ring-gray-300",  text: "text-gray-400",   bg: "" },
  { ring: "ring-gray-300",  text: "text-gray-400",   bg: "" },
  { ring: "ring-gray-300",  text: "text-gray-400",   bg: "" },
  { ring: "ring-gray-300",  text: "text-gray-400",   bg: "" },
];

function initials(name: string) {
  const parts = name.trim().split(" ");
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

const BackIcon = () => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const Contributors = () => {
  const navigate = useNavigate();
  const total = TOP_CONTRIBUTORS.reduce((s, c) => s + c.count, 0);

  return (
    <div className="min-h-screen bg-bg-light flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 bg-bg-white2">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-full hover:bg-black/10 transition-colors"
        >
          <BackIcon />
        </button>
        <h1 className="text-sm font-semibold text-primary flex-1">Top Contributors</h1>
      </div>

      <div className="flex flex-col gap-4 px-4 py-5 max-w-lg mx-auto w-full">
        {/* summary card */}
        <div className="bg-white rounded-2xl shadow-sm p-4 flex justify-around">
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-lg font-bold text-primary">{TOP_CONTRIBUTORS.length}</span>
            <span className="text-[10px] text-gray-400 uppercase tracking-wide">Contributors</span>
          </div>
          <div className="w-px bg-gray-100" />
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-lg font-bold text-primary">{total}</span>
            <span className="text-[10px] text-gray-400 uppercase tracking-wide">Total edits</span>
          </div>
        </div>

        {/* list */}
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide px-1">Leaderboard</p>
          {TOP_CONTRIBUTORS.map((c, i) => {
            const rank = RANK_STYLES[i] ?? RANK_STYLES[RANK_STYLES.length - 1];
            const avatar = AVATAR_COLORS[i] ?? AVATAR_COLORS[AVATAR_COLORS.length - 1];
            const pct = Math.round((c.count / TOP_CONTRIBUTORS[0].count) * 100);

            return (
              <div
                key={c.name}
                className={`bg-white rounded-2xl shadow-sm px-4 py-3.5 flex items-center gap-3 ${rank.bg}`}
              >
                {/* rank */}
                <div className={`w-6 h-6 rounded-full ring-1.5 flex items-center justify-center flex-none ${rank.ring}`}>
                  <span className={`text-[10px] font-black ${rank.text}`}>{i + 1}</span>
                </div>

                {/* avatar */}
                <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-none text-xs font-bold ${avatar}`}>
                  {initials(c.name)}
                </div>

                {/* name + bar */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{c.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-1 rounded-full bg-gray-100">
                      <div
                        className="h-1 rounded-full bg-blue-950/30"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-gray-400 flex-none">since {c.joined}</span>
                  </div>
                </div>

                {/* count */}
                <span className={`text-xs font-bold px-2 py-1 rounded-full flex-none ${
                  i === 0 ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-500"
                }`}>
                  {c.count}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Contributors;
