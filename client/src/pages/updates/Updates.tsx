import { useNavigate } from "react-router-dom";

type ChangeType = "lyrics" | "translation" | "new" | "correction";

const CHANGE_LABEL: Record<ChangeType, { label: string; color: string }> = {
  lyrics:      { label: "Lyrics updated",    color: "bg-blue-100 text-blue-700" },
  translation: { label: "Translation added", color: "bg-purple-100 text-purple-700" },
  new:         { label: "New song",          color: "bg-emerald-100 text-emerald-700" },
  correction:  { label: "Correction",        color: "bg-orange-100 text-orange-700" },
};

const RECENT_UPDATES: {
  id: number;
  songNumber: number;
  songTitle: string;
  contributor: string;
  type: ChangeType;
  date: string;
}[] = [
  { id: 1, songNumber: 23, songTitle: "Nangna Pathingna",   contributor: "Peter Mate",    type: "lyrics",      date: "2026-06-07T08:00:00" },
  { id: 2, songNumber: 45, songTitle: "Dunpuya Laakna",     contributor: "Mary Thangal",  type: "translation", date: "2026-06-06T14:30:00" },
  { id: 3, songNumber: 78, songTitle: "Siamsin Laa",        contributor: "James Nampui",  type: "correction",  date: "2026-06-05T09:15:00" },
  { id: 4, songNumber: 92, songTitle: "Thoupa Laa",         contributor: "Sara Lhungdim", type: "new",         date: "2026-06-04T11:00:00" },
  { id: 5, songNumber: 12, songTitle: "Pathingna Laa",      contributor: "Ruth Mungsang", type: "lyrics",      date: "2026-06-01T16:45:00" },
  { id: 6, songNumber: 56, songTitle: "Siamsin Mathangna",  contributor: "Peter Mate",    type: "new",         date: "2026-05-30T10:00:00" },
  { id: 7, songNumber: 34, songTitle: "Laakna Pathingna",   contributor: "Mary Thangal",  type: "correction",  date: "2026-05-28T13:20:00" },
];

function timeAgo(dateStr: string) {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function isNew(dateStr: string) {
  return Date.now() - new Date(dateStr).getTime() < 3 * 24 * 60 * 60 * 1000;
}

const BackIcon = () => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const UserIcon = () => (
  <svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const Updates = () => {
  const navigate = useNavigate();
  const newCount = RECENT_UPDATES.filter((u) => isNew(u.date)).length;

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
        <h1 className="text-sm font-semibold text-primary flex-1">New Updates</h1>
        {newCount > 0 && (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500 text-white">
            {newCount} new
          </span>
        )}
      </div>

      <div className="flex flex-col gap-3 px-4 py-5 max-w-lg mx-auto w-full">
        {RECENT_UPDATES.map((u) => {
          const badge = CHANGE_LABEL[u.type];
          const fresh = isNew(u.date);

          return (
            <button
              key={u.id}
              onClick={() => navigate(`/song/${u.songNumber}`)}
              className="bg-white rounded-2xl shadow-sm px-4 py-3.5 flex flex-col gap-2 text-left hover:shadow-md transition-shadow w-full"
            >
              {/* top row */}
              <div className="flex items-center gap-2 min-w-0">
                {fresh && (
                  <span className="w-2 h-2 rounded-full bg-blue-500 flex-none" />
                )}
                <span className="text-[11px] font-bold text-blue-950 bg-blue-950/8 px-2 py-0.5 rounded flex-none">
                  #{u.songNumber}
                </span>
                <span className="text-sm font-semibold text-gray-800 truncate flex-1">{u.songTitle}</span>
                <span className="text-[10px] text-gray-400 flex-none">{timeAgo(u.date)}</span>
              </div>

              {/* bottom row */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${badge.color}`}>
                  {badge.label}
                </span>
                <span className="flex items-center gap-1 text-[11px] text-gray-400 ml-auto">
                  <UserIcon />
                  {u.contributor}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Updates;
