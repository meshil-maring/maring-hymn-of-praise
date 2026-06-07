import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

import { useBookmarks } from "../../context/BookmarkContext";
import BackIcon from "../../assets/icons/back";
import MenuIcon from "../../assets/icons/menu_dot";

const Navigation = ({ id, title }: any) => {
  const navigate = useNavigate();
  const [openNav, setOpenNav] = useState<boolean>(false);

  const { isBookmark, removeBookmark, addBookmark } = useBookmarks();

  const numericId = Number(id);

  // Check bookmark on first load
  useEffect(() => {
    isBookmark(numericId);
  }, [numericId, isBookmark]);

  const navigateHomeHandler = () => navigate("/");

  const toggleNavHandler = () => setOpenNav((prev) => !prev);
  const closeNavHandler = () => setOpenNav(false);

  const navigatePage = (value: string) => {
    if (value === "edit") navigate(`/song/edit/${numericId}`);
    if (value === "report") navigate(`/contribute/submit?songId=${numericId}`);
  };

  const [copied, setCopied] = useState(false);

  const shareHandling = async () => {
    const url = `${window.location.origin}/song/${numericId}`;
    const shareData = { title: `${numericId}. ${title}`, text: `Maring Hymn #${numericId}: ${title}`, url };
    if (navigator.share) {
      try { await navigator.share(shareData); } catch {}
    } else {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
    closeNavHandler();
  };

  return (
    <nav className="flex w-full justify-between p-4 bg-bg-alpha shadow relative">
      {copied && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-3 py-1.5 rounded-full z-30 whitespace-nowrap">
          Link copied!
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

      {openNav && (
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
              onClick={() => navigatePage("report")}
            >
              Report
            </button>
          </menu>
        </aside>
      )}
    </nav>
  );
};

export default Navigation;
