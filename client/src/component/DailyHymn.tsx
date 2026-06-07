import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

type Song = { id: string; title: string };

const DailyHymn = () => {
  const [hymn, setHymn] = useState<Song | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("/index.json")
      .then((r) => r.json())
      .then((songs: Song[]) => {
        const start = new Date("2026-01-01").getTime();
        const dayIndex = Math.floor((Date.now() - start) / 86_400_000);
        setHymn(songs[Math.abs(dayIndex) % songs.length]);
      })
      .catch(() => {});
  }, []);

  if (!hymn) return null;

  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  return (
    <button
      onClick={() => navigate(`/song/${Number(hymn.id)}`)}
      className="mx-4 mb-3 rounded-2xl bg-blue-950 text-white px-4 py-3 flex flex-col gap-1 text-left shadow-md active:scale-98 transition-transform"
    >
      <span className="text-[10px] font-semibold uppercase tracking-widest text-blue-300">
        Hymn of the Day · {today}
      </span>
      <div className="flex items-center gap-2">
        <span className="text-2xl font-bold opacity-40">#{hymn.id}</span>
        <span className="text-base font-semibold leading-snug">{hymn.title}</span>
      </div>
      <span className="text-[11px] text-blue-200 mt-0.5">Tap to read →</span>
    </button>
  );
};

export default DailyHymn;
