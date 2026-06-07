import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const BackIcon = () => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const PlusIcon = () => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const TrashIcon = () => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" /><path d="M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
);

type Section = { type: "verse" | "chorus"; lines: string[] };
type Song = { id: number; title: string; key: string; sections: Section[] };

const DUMMY_SONG: Song = {
  id: 0,
  title: "",
  key: "G",
  sections: [
    { type: "verse", lines: ["First line of verse 1", "Second line of verse 1"] },
    { type: "chorus", lines: ["Chorus line 1", "Chorus line 2"] },
  ],
};

const AdminSongEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [song, setSong] = useState<Song | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!sessionStorage.getItem("admin_session")) {
      navigate("/admin/login", { replace: true });
      return;
    }
    // UI-only: load dummy data; replace fetch with real API
    fetch(`https://maring-hymn-of-praise-server.onrender.com/song/${id}`)
      .then((r) => r.json())
      .then((data) => setSong(data))
      .catch(() => setSong({ ...DUMMY_SONG, id: Number(id), title: `Song ${id}` }));
  }, [id, navigate]);

  const updateLine = (sIdx: number, lIdx: number, value: string) => {
    if (!song) return;
    const next = structuredClone(song);
    next.sections[sIdx].lines[lIdx] = value;
    setSong(next);
  };

  const addLine = (sIdx: number) => {
    if (!song) return;
    const next = structuredClone(song);
    next.sections[sIdx].lines.push("");
    setSong(next);
  };

  const removeLine = (sIdx: number, lIdx: number) => {
    if (!song) return;
    const next = structuredClone(song);
    next.sections[sIdx].lines.splice(lIdx, 1);
    setSong(next);
  };

  const handleSave = () => {
    // UI-only — wire to PATCH/PUT API later
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  let verseCount = 0;

  if (!song) {
    return (
      <div className="min-h-screen bg-bg-light flex items-center justify-center">
        <p className="text-sm text-gray-400">Loading song…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-light flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-bg-white2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate("/admin/songs")}
            className="p-2 rounded-full hover:bg-black/10 transition-colors"
          >
            <BackIcon />
          </button>
          <div>
            <p className="text-sm font-semibold text-primary leading-none">
              #{song.id} {song.title}
            </p>
            <p className="text-[10px] text-gray-400 leading-none mt-0.5">Admin edit</p>
          </div>
        </div>

        <button
          onClick={handleSave}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            saved ? "bg-green-500 text-white" : "bg-blue-950 text-white hover:bg-blue-900"
          }`}
        >
          {saved ? "Saved!" : "Save"}
        </button>
      </div>

      {/* Meta row */}
      <div className="px-4 py-3 bg-white border-b border-gray-100 flex items-center gap-4 max-w-lg mx-auto w-full">
        <div className="flex flex-col gap-0.5 flex-1">
          <label className="text-[10px] font-medium text-gray-400 uppercase tracking-wide">Title</label>
          <input
            value={song.title}
            onChange={(e) => setSong({ ...song, title: e.target.value })}
            className="text-sm font-medium text-primary outline-none border-b border-transparent focus:border-blue-950/30 transition pb-0.5 bg-transparent"
          />
        </div>
        <div className="flex flex-col gap-0.5 w-16">
          <label className="text-[10px] font-medium text-gray-400 uppercase tracking-wide">Key</label>
          <input
            value={song.key}
            onChange={(e) => setSong({ ...song, key: e.target.value })}
            className="text-sm font-medium text-primary outline-none border-b border-transparent focus:border-blue-950/30 transition pb-0.5 bg-transparent"
          />
        </div>
      </div>

      {/* Sections */}
      <div className="flex flex-col gap-4 px-4 py-4 max-w-lg mx-auto w-full pb-10">
        {song.sections.map((section, sIdx) => {
          if (section.type !== "chorus") verseCount++;
          const label = section.type === "chorus" ? "Chorus" : `Verse ${verseCount}`;

          return (
            <div key={sIdx} className="bg-white rounded-xl shadow-sm overflow-hidden">
              {/* Section header */}
              <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">{label}</span>
                <button
                  onClick={() => addLine(sIdx)}
                  className="flex items-center gap-1 text-xs text-blue-950 font-medium hover:bg-blue-950/5 px-2 py-1 rounded-lg transition-colors"
                >
                  <PlusIcon />
                  Add line
                </button>
              </div>

              {/* Lines */}
              <div className="flex flex-col divide-y divide-gray-50">
                {section.lines.map((line, lIdx) => (
                  <div key={lIdx} className="flex items-center gap-2 px-4 py-2">
                    <span className="text-[10px] text-gray-300 w-4 text-right flex-none">{lIdx + 1}</span>
                    <input
                      value={line}
                      onChange={(e) => updateLine(sIdx, lIdx, e.target.value)}
                      className="flex-1 text-sm text-gray-800 outline-none bg-transparent border-b border-transparent focus:border-blue-950/30 transition py-0.5"
                      placeholder={`Line ${lIdx + 1}…`}
                    />
                    {section.lines.length > 1 && (
                      <button
                        onClick={() => removeLine(sIdx, lIdx)}
                        className="text-gray-300 hover:text-red-400 transition-colors flex-none"
                      >
                        <TrashIcon />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminSongEdit;
