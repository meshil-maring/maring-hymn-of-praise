import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Back from "../../assets/icons/back";
import { useWorshipSets } from "../../context/WorshipSetContext";
import type { WorshipSet } from "../../context/WorshipSetContext";

const WorshipSets = ({ onClose }: { onClose: () => void }) => {
  const { sets, createSet, deleteSet, removeHymnFromSet, moveHymn, activateSet } =
    useWorshipSets();
  const [detailSet, setDetailSet] = useState<string | null>(null);
  const [newSetName, setNewSetName] = useState("");
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  const currentDetail: WorshipSet | undefined = sets.find((s) => s.id === detailSet);

  const handleCreate = () => {
    if (!newSetName.trim()) return;
    createSet(newSetName.trim());
    setNewSetName("");
    setCreating(false);
  };

  const handleStartSet = (set: WorshipSet) => {
    if (set.hymns.length === 0) return;
    activateSet(set.id);
    onClose();
    navigate(`/song/${set.hymns[0].id}`);
  };

  // Detail view
  if (detailSet && currentDetail) {
    return (
      <div className="bg-bg-white2 flex flex-col h-screen w-full absolute top-0 left-0 z-40">
        <nav className="bg-bg-light flex p-3 w-full items-center gap-3">
          <button onClick={() => setDetailSet(null)}>
            <Back fill="currentColor" />
          </button>
          <p className="flex-1 text-active font-semibold truncate">{currentDetail.name}</p>
          <button
            onClick={() => {
              deleteSet(currentDetail.id);
              setDetailSet(null);
            }}
            className="text-xs text-red-400 px-2"
          >
            Delete
          </button>
        </nav>

        {currentDetail.hymns.length === 0 ? (
          <p className="text-center text-gray-400 mt-12 text-sm px-6">
            No hymns yet. Go to a song and tap the menu → Add to Set.
          </p>
        ) : (
          <>
            <div className="flex-1 overflow-auto p-3">
              <ul className="flex flex-col gap-3">
                {currentDetail.hymns.map((hymn, idx) => (
                  <div key={hymn.id} className="flex items-center gap-2">
                    <div className="flex flex-col gap-0.5 items-center">
                      <button
                        disabled={idx === 0}
                        onClick={() => moveHymn(currentDetail.id, idx, idx - 1)}
                        className="text-gray-400 disabled:opacity-20 text-xs px-1 py-0.5"
                      >
                        ▲
                      </button>
                      <button
                        disabled={idx === currentDetail.hymns.length - 1}
                        onClick={() => moveHymn(currentDetail.id, idx, idx + 1)}
                        className="text-gray-400 disabled:opacity-20 text-xs px-1 py-0.5"
                      >
                        ▼
                      </button>
                    </div>
                    <button
                      onClick={() => {
                        onClose();
                        navigate(`/song/${hymn.id}`);
                      }}
                      className="flex gap-3 items-center flex-1"
                    >
                      <p className="bg-yellow h-9 w-9 flex justify-center items-center rounded-full shrink-0 font-bold text-black text-sm">
                        {hymn.id}
                      </p>
                      <p className="text-active text-sm text-left flex-1">{hymn.title}</p>
                    </button>
                    <button
                      onClick={() => removeHymnFromSet(currentDetail.id, hymn.id)}
                      className="text-red-400 text-sm px-2 py-1"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </ul>
            </div>
            <div className="p-4 border-t border-gray-100">
              <button
                onClick={() => handleStartSet(currentDetail)}
                className="w-full bg-blue-950 text-white rounded-xl py-3 font-semibold text-sm"
              >
                Start Set Navigation →
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  // List view
  return (
    <div className="bg-bg-white2 flex flex-col h-screen w-full absolute top-0 left-0 z-40">
      <nav className="bg-bg-light flex p-3 w-full items-center">
        <button onClick={onClose}>
          <Back fill="currentColor" />
        </button>
        <p className="flex-1 text-center text-active font-semibold">Worship Sets</p>
        <button
          onClick={() => setCreating(true)}
          className="text-active font-bold text-xl px-2"
        >
          +
        </button>
      </nav>

      {creating && (
        <div className="flex gap-2 p-3 border-b border-gray-200 bg-bg-light">
          <input
            autoFocus
            value={newSetName}
            onChange={(e) => setNewSetName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            placeholder="Set name..."
            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none bg-white text-gray-800"
          />
          <button
            onClick={handleCreate}
            disabled={!newSetName.trim()}
            className="bg-blue-950 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-40"
          >
            Create
          </button>
          <button
            onClick={() => {
              setCreating(false);
              setNewSetName("");
            }}
            className="text-gray-400 px-2 text-sm"
          >
            Cancel
          </button>
        </div>
      )}

      <div className="p-3 flex-1 overflow-auto">
        {sets.length === 0 ? (
          <p className="text-center text-gray-400 mt-12 text-sm">
            No sets yet.{"\n"}Tap + to create one.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {sets.map((set) => (
              <button
                key={set.id}
                onClick={() => setDetailSet(set.id)}
                className="flex items-center justify-between w-full bg-white rounded-xl px-4 py-3 shadow-sm"
              >
                <div className="text-left">
                  <p className="text-active font-semibold text-sm">{set.name}</p>
                  <p className="text-xs text-gray-400">
                    {set.hymns.length} hymn{set.hymns.length !== 1 ? "s" : ""}
                  </p>
                </div>
                <span className="text-gray-300 text-lg">›</span>
              </button>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default WorshipSets;
