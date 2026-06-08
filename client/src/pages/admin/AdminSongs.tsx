import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const BackIcon = () => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const SearchIcon = () => (
  <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const EditIcon = () => (
  <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

// Dummy song list — replace with real API
const DUMMY_SONGS = [
  { id: 1, title: "Nangna Pathingna", key: "G" },
  { id: 2, title: "Dunpuya Laakna", key: "C" },
  { id: 3, title: "Pathingna Laa", key: "D" },
  { id: 4, title: "Siamsin Laa", key: "A" },
  { id: 5, title: "Maring Mathangna", key: "E" },
  { id: 6, title: "Laak Pathingna", key: "F" },
  { id: 7, title: "Namsang Lam", key: "G" },
  { id: 8, title: "Lungsim Namsang", key: "B" },
  { id: 9, title: "Pathingna Wunglam", key: "C" },
  { id: 10, title: "Muangna Laakna", key: "D" },
  { id: 11, title: "Nangna Dun Puya", key: "Am" },
  { id: 12, title: "Namsang Puya Laa", key: "Em" },
];

const AdminSongs = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!sessionStorage.getItem("admin_session")) {
      navigate("/admin/login", { replace: true });
    }
  }, [navigate]);

  const filtered = DUMMY_SONGS.filter(
    (s) =>
      s.title.toLowerCase().includes(query.toLowerCase()) ||
      String(s.id).includes(query)
  );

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
        <h1 className="text-sm font-semibold text-primary">Songs</h1>
      </div>

      <div className="flex flex-col gap-3 px-4 py-4 max-w-lg mx-auto w-full">
        {/* Search */}
        <div className="flex items-center gap-2 bg-white rounded-xl shadow-sm px-3 py-2.5">
          <SearchIcon />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 text-sm outline-none bg-transparent placeholder:text-gray-400"
            placeholder="Search by title or number…"
          />
          {query && (
            <button onClick={() => setQuery("")} className="text-gray-400 text-xs">✕</button>
          )}
        </div>

        {/* Count */}
        <p className="text-xs text-gray-400 px-1">
          {filtered.length} song{filtered.length !== 1 ? "s" : ""}
        </p>

        {/* List */}
        <div className="flex flex-col gap-2">
          {filtered.map((song) => (
            <div
              key={song.id}
              className="bg-white rounded-xl shadow-sm px-4 py-3 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-blue-950 bg-blue-950/8 px-2 py-0.5 rounded min-w-[32px] text-center">
                  #{song.id}
                </span>
                <div>
                  <p className="text-sm font-medium text-gray-800">{song.title}</p>
                  <p className="text-[10px] text-gray-400">Key: {song.key}</p>
                </div>
              </div>
              <button
                onClick={() => navigate(`/admin/songs/edit/${song.id}`)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-950 text-white text-xs font-medium hover:bg-blue-900 transition-colors"
              >
                <EditIcon />
                Edit
              </button>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="bg-white rounded-xl shadow-sm px-4 py-8 text-center">
              <p className="text-sm text-gray-400">No songs found for "{query}"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminSongs;
