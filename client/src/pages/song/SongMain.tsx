import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import Search from "../../component/nav/header/Search";
import SearchIcon from "../../assets/icons/search";

import Navigation from "./Navigation";
import TypeSelect from "./TypeSelect";
import SongLyrics from "./SongLyrics";
import PageNavigate from "./PageNavigate";
import ZoomButton from "../../component/ZoomButton";
import SwipeHint from "./SwipeHint";
import SetNavBar from "./SetNavBar";
import { useSettings } from "../../context/SettingsContext";

interface SongData {
  _id: string;
  id: number;
  title: string;
  key: string;
  sections: any;
  image?: string;
}

const SongMain = () => {
  const { settings } = useSettings();
  const [songData, setSongData] = useState<SongData | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [touchX, setTouchX] = useState<number | null>(null);
  const [translateX, setTranslateX] = useState(0);
  const [fontSize, setFontSize] = useState<number>(settings.defaultFontSize);
  const [activeType, setActiveType] = useState<"song" | "tune">("song");
  const [tuneImages, setTuneImages] = useState<string[]>([]);
  const [tuneLoading, setTuneLoading] = useState(false);
  const [tunePage, setTunePage] = useState(0);

  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const songId = Number(id);

  const [showTutorial, setShowTutorial] = useState(
    searchParams.get("tutorial") === "true"
  );

  const handleTutorialClose = () => {
    setShowTutorial(false);
    setSearchParams({}, { replace: true });
  };

  // Track recently viewed
  useEffect(() => {
    if (!songId) return;
    const RV_KEY = "recentlyViewed";
    const existing: { id: number; title: string; viewedAt: number }[] = JSON.parse(
      localStorage.getItem(RV_KEY) || "[]"
    );
    const filtered = existing.filter((r) => r.id !== songId);
    const updated = [{ id: songId, title: "", viewedAt: Date.now() }, ...filtered].slice(0, 10);
    localStorage.setItem(RV_KEY, JSON.stringify(updated));
  }, [songId]);

  // Load song data
  useEffect(() => {
    const saved = localStorage.getItem("songData");

    if (saved) {
      const allSongs = JSON.parse(saved);
      const found = allSongs.find((item: any) => item.id === songId);
      if (found) {
        setSongData(found);
        // Update recently viewed title
        const RV_KEY = "recentlyViewed";
        const existing: { id: number; title: string; viewedAt: number }[] = JSON.parse(
          localStorage.getItem(RV_KEY) || "[]"
        );
        localStorage.setItem(
          RV_KEY,
          JSON.stringify(existing.map((r) => (r.id === songId ? { ...r, title: found.title } : r)))
        );
      }
    }

    // Always fetch fresh data so image and other updates are reflected
    fetch(`${import.meta.env.VITE_SERVER_URL}/song/${songId}`)
      .then((res) => res.json())
      .then((data) => {
        setSongData(data);
        // Update recently viewed with fresh title
        const RV_KEY = "recentlyViewed";
        const existing: { id: number; title: string; viewedAt: number }[] = JSON.parse(
          localStorage.getItem(RV_KEY) || "[]"
        );
        localStorage.setItem(
          RV_KEY,
          JSON.stringify(existing.map((r) => (r.id === songId ? { ...r, title: data.title } : r)))
        );
      })
      .catch(console.error);
  }, [songId]);

  // Fetch tune images whenever the song or tab changes to "tune"
  useEffect(() => {
    if (activeType !== "tune") return;
    setTuneLoading(true);
    setTunePage(0);
    fetch(`${import.meta.env.VITE_SERVER_URL}/song/${songId}/tune`)
      .then((res) => res.json())
      .then((data) => setTuneImages(data.images ?? []))
      .catch(() => setTuneImages([]))
      .finally(() => setTuneLoading(false));
  }, [songId, activeType]);

  // Back button handling
  useEffect(() => {
    const handleBack = (event: PopStateEvent) => {
      event.preventDefault();
      navigate("/");
    };
    window.addEventListener("popstate", handleBack);
    return () => window.removeEventListener("popstate", handleBack);
  }, [navigate]);

  // Touch swipe for search
  const startTouch = (e: React.TouchEvent) => setTouchX(e.touches[0].clientX);

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchX !== null) {
      const diff = e.touches[0].clientX - touchX;
      if (diff > 0 && diff < 200) setTranslateX(diff);
    }
  };

  const endTouch = () => {
    if (translateX > 100) setIsSearching(true);
    setTranslateX(0);
    setTouchX(null);
  };

  const handleSearchClose = () => setIsSearching(false);

  const handleCopyLyrics = async (): Promise<boolean> => {
    if (!songData) return false;
    let text = `#${songId} – ${songData.title}\nKey: ${songData.key}\n\n`;
    let verseCount = 0;
    for (const section of songData.sections) {
      if (section.type === "verse") {
        verseCount++;
        text += `${verseCount}.\n${section.lines.join("\n")}\n\n`;
      } else {
        text += `Chorus:\n${section.lines.join("\n")}\n\n`;
      }
    }
    try {
      await navigator.clipboard.writeText(text.trim());
      return true;
    } catch {
      return false;
    }
  };

  if (!songData) {
    return (
      <div className="flex items-center justify-center h-screen text-lg font-semibold">
        Loading...
      </div>
    );
  }

  return (
    <div
      className="flex flex-col h-screen justify-center relative scrollbar-hidden"
      style={{ height: "calc(var(--vh) * 100)" }}
    >
      <Navigation id={songId} title={songData.title} onCopyLyrics={handleCopyLyrics} />
      <TypeSelect active={activeType} onChange={setActiveType} />

      {/* Lyrics or Tune image */}
      {activeType === "song" ? (
        <SongLyrics
          fontSize={fontSize}
          song={{
            key: songData.key,
            sections: songData.sections,
          }}
        />
      ) : (
        <div className="flex-1 overflow-auto flex flex-col items-center p-4 gap-3">
          {tuneLoading ? (
            <p className="text-gray-400 mt-20 text-center">Loading tune...</p>
          ) : tuneImages.length > 0 ? (
            <>
              <img
                src={tuneImages[tunePage]}
                alt={`Tune for ${songData.title} page ${tunePage + 1}`}
                className="max-w-full rounded-lg shadow"
              />
              {tuneImages.length > 1 && (
                <div className="flex gap-3 items-center mt-2">
                  <button
                    onClick={() => setTunePage((p) => Math.max(0, p - 1))}
                    disabled={tunePage === 0}
                    className="px-4 py-1 rounded-lg bg-bg-white2 text-primary/60 disabled:opacity-30 text-sm"
                  >
                    Prev
                  </button>
                  <span className="text-primary/50 text-sm">
                    {tunePage + 1} / {tuneImages.length}
                  </span>
                  <button
                    onClick={() => setTunePage((p) => Math.min(tuneImages.length - 1, p + 1))}
                    disabled={tunePage === tuneImages.length - 1}
                    className="px-4 py-1 rounded-lg bg-bg-white2 text-primary/60 disabled:opacity-30 text-sm"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <p className="text-gray-400 mt-20 text-center">
              No tune image available for this song.
            </p>
          )}
        </div>
      )}

      <PageNavigate />

      {/* Swipe area */}
      <div
        onTouchStart={startTouch}
        onTouchMove={handleTouchMove}
        onTouchEnd={endTouch}
        className="w-[20%] rounded-r-2xl h-[70%] fixed z-20 bottom-18 left-2"
      ></div>

      <SetNavBar currentId={songId} />

      {isSearching && <Search searchClickHandler={handleSearchClose} />}
      <SwipeHint
        open={showTutorial ? true : undefined}
        onClose={showTutorial ? handleTutorialClose : undefined}
      />

      {/* Zoom control */}
      {settings.zoomFeature && (
        <ZoomButton fontSize={fontSize} onFontSizeChange={setFontSize} />
      )}

      {/* Search icon with swipe animation */}
      <aside
        style={{
          transform: `translateX(${Math.min(translateX, 100)}px)`,
        }}
        className={`fixed rounded-full p-1 -left-10 transition-all duration-200 ${
          translateX > 100 ? "bg-active" : "bg-active/10"
        }`}
      >
        <SearchIcon size={32} stroke={translateX > 100 ? "white" : "black"} />
      </aside>
    </div>
  );
};

export default SongMain;
