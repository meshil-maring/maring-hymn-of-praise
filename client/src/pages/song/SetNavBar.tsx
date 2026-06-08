import { useNavigate } from "react-router-dom";
import { useWorshipSets } from "../../context/WorshipSetContext";

const SetNavBar = ({ currentId }: { currentId: number }) => {
  const { sets, activeSetId, activateSet } = useWorshipSets();
  const navigate = useNavigate();

  if (!activeSetId) return null;
  const set = sets.find((s) => s.id === activeSetId);
  if (!set || set.hymns.length === 0) return null;

  const idx = set.hymns.findIndex((h) => h.id === currentId);
  const prev = idx > 0 ? set.hymns[idx - 1] : null;
  const next = idx >= 0 && idx < set.hymns.length - 1 ? set.hymns[idx + 1] : null;
  const position = idx >= 0 ? `${idx + 1} / ${set.hymns.length}` : `? / ${set.hymns.length}`;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-blue-950 text-white flex items-center justify-between px-4 py-2 z-30 shadow-xl">
      <button
        disabled={!prev}
        onClick={() => prev && navigate(`/song/${prev.id}`)}
        className="text-sm font-bold disabled:opacity-30 w-16 text-left"
      >
        ‹ Prev
      </button>
      <div className="text-center flex-1 px-2 min-w-0">
        <p className="font-semibold text-xs truncate">{set.name}</p>
        <p className="text-[10px] opacity-70">{position}</p>
      </div>
      <div className="flex items-center gap-2 w-16 justify-end">
        <button
          disabled={!next}
          onClick={() => next && navigate(`/song/${next.id}`)}
          className="text-sm font-bold disabled:opacity-30"
        >
          Next ›
        </button>
        <button onClick={() => activateSet(null)} className="text-xs opacity-50">
          ✕
        </button>
      </div>
    </div>
  );
};

export default SetNavBar;
