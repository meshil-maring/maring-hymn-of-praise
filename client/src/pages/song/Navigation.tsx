import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

import { useBookmarks } from "../../context/BookmarkContext";
import { useWorshipSets } from "../../context/WorshipSetContext";
import BackIcon from "../../assets/icons/back";
import MenuIcon from "../../assets/icons/menu_dot";

const Navigation = ({
  id,
  title,
  onCopyLyrics,
}: {
  id: number;
  title: string;
  onCopyLyrics?: () => Promise<boolean>;
}) => {
  const navigate = useNavigate();
  const [openNav, setOpenNav] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [addingToSet, setAddingToSet] = useState(false);
  const [newSetName, setNewSetName] = useState("");

  const { isBookmark, removeBookmark, addBookmark } = useBookmarks();
  const { sets, createSet, addHymnToSet } = useWorshipSets();

  const numericId = Number(id);

  useEffect(() => {
    isBookmark(numericId);
  }, [numericId, isBookmark]);

  const navigateHomeHandler = () => navigate("/");
  const toggleNavHandler = () => setOpenNav((prev) => !prev);
  const closeNavHandler = () => {
    setOpenNav(false);
    setAddingToSet(false);
    setNewSetName("");
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2000);
  };

  const navigatePage = (value: string) => {
    if (value === "edit") navigate(`/song/edit/${numericId}`);
    if (value === "report") navigate(`/contribute/submit?songId=${numericId}`);
  };

  const shareHandling = async () => {
    const url = `${window.location.origin}/song/${numericId}`;
    const shareData = {
      title: `${numericId}. ${title}`,
      text: `Maring Hymn #${numericId}: ${title}`,
      url,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {}
    } else {
      await navigator.clipboard.writeText(url);
      showToast("Link copied!");
    }
    closeNavHandler();
  };

  const handleCopyLyrics = async () => {
    if (onCopyLyrics) {
      const ok = await onCopyLyrics();
      if (ok) showToast("Lyrics copied!");
    }
    closeNavHandler();
  };

  const handleAddToSet = (setId: string) => {
    addHymnToSet(setId, { id: numericId, title });
    setAddingToSet(false);
    closeNavHandler();
    showToast("Added to set!");
  };

  const handleCreateAndAdd = () => {
    if (!newSetName.trim()) return;
    const id = createSet(newSetName.trim());
    addHymnToSet(id, { id: numericId, title });
    setNewSetName("");
    setAddingToSet(false);
    closeNavHandler();
    showToast("Added to new set!");
  };

  return (
    <nav className="flex w-full justify-between p-4 bg-bg-alpha shadow relative">
      {toastMsg && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-3 py-1.5 rounded-full z-30 whitespace-nowrap">
          {toastMsg}
        </div>
      )}
      <button onClick={navigateHomeHandler}>
        <BackIcon fill="currentColor" />
      </button>

      <div className="flex gap-1 text-sm font-bold text-center mx-4">
        <p>{numericId}.</p>
        <h1>{title}</h1>
      </div>

      <button onClick={toggleNavHandler}>
        <MenuIcon fill="currentColor" />
      </button>

      {openNav && !addingToSet && (
        <aside
          onClick={closeNavHandler}
          className="fixed top-0 left-0 h-full w-full bg-black/50 z-10"
        >
          <menu
            onClick={(e) => e.stopPropagation()}
            className="action-menu flex flex-col items-start mt-14 bg-active gap-4 w-fit px-6 rounded-xl text-white py-6 ml-auto mr-4 z-20 shadow-lg"
          >
            <button
              className="w-full text-start"
              type="button"
              onClick={() =>
                isBookmark(numericId)
                  ? removeBookmark(numericId)
                  : addBookmark(numericId, title)
              }
            >
              {isBookmark(numericId) ? "Remove Bookmark" : "Add Bookmark"}
            </button>

            <button
              className="w-full text-start"
              type="button"
              onClick={() => navigatePage("edit")}
            >
              Edit
            </button>

            <button
              className="w-full text-start"
              type="button"
              onClick={shareHandling}
            >
              Share
            </button>

            <button
              className="w-full text-start"
              type="button"
              onClick={handleCopyLyrics}
            >
              Copy Lyrics
            </button>

            <button
              className="w-full text-start"
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setAddingToSet(true);
              }}
            >
              Add to Set
            </button>

            <button
              className="w-full text-start"
              type="button"
              onClick={() => navigatePage("report")}
            >
              Report
            </button>
          </menu>
        </aside>
      )}

      {addingToSet && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/60"
          onClick={() => setAddingToSet(false)}
        >
          <div
            className="w-full bg-white rounded-t-2xl p-4 pb-8 max-h-[70vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-semibold text-center mb-3 text-gray-800">
              Add to Set
            </p>
            <div className="flex-1 overflow-auto mb-3">
              {sets.length === 0 ? (
                <p className="text-center text-gray-400 text-sm py-3">
                  No sets yet. Create one below.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {sets.map((set) => (
                    <button
                      key={set.id}
                      onClick={() => handleAddToSet(set.id)}
                      className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-xl text-sm"
                    >
                      <span className="text-gray-700 font-medium">{set.name}</span>
                      <span className="text-xs text-gray-400">
                        {set.hymns.length} hymn{set.hymns.length !== 1 ? "s" : ""}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <input
                autoFocus
                value={newSetName}
                onChange={(e) => setNewSetName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreateAndAdd()}
                placeholder="New set name..."
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none"
              />
              <button
                onClick={handleCreateAndAdd}
                disabled={!newSetName.trim()}
                className="bg-blue-950 text-white px-3 py-2 rounded-lg text-sm font-medium disabled:opacity-40"
              >
                + Create
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navigation;
