import { useState, useEffect, useRef, useMemo } from "react";
import ListItem from "./ListItem";
import { useBookmarks } from "../../context/BookmarkContext";
import { useSettings } from "../../context/SettingsContext";

interface TopicalEntry {
  id: number;
  title: string;
}

interface TopicalCategory {
  category: string;
  list: TopicalEntry[];
}

const isOrderType = (type: string) =>
  type === "Numerical" || type === "Alphabetical";

const ITEM_HEIGHT = 44;
const BUFFER = 8;

const ListView = ({ listType }: { listType: string }) => {
  const [listData, setListData] = useState<{ id: string; title: string }[]>([]);
  const [topicalData, setTopicalData] = useState<TopicalCategory[]>([]);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(600);
  const [showOverlay, setShowOverlay] = useState(false);
  const { addBookmark, removeBookmark, isBookmark } = useBookmarks();
  const { settings } = useSettings();
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastScrollIndexRef = useRef(0);
  const lastScrollTopRef = useRef(0);
  const scrollSaveTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    fetch("/index.json")
      .then((res) => res.json())
      .then((data) => setListData(data));

    fetch("/topical_index.json")
      .then((res) => res.json())
      .then((data) => setTopicalData(data));
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      setContainerHeight(el.clientHeight);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const displayData = useMemo(() => {
    if (isOrderType(listType)) {
      return [...listData].sort((a, b) =>
        listType === "Numerical"
          ? a.id.localeCompare(b.id)
          : a.title.localeCompare(b.title)
      );
    }

    return (topicalData.find((t) => t.category === listType)?.list ?? []).map(
      (item) => ({ id: String(item.id), title: item.title })
    );
  }, [listData, listType, topicalData]);

  useEffect(() => {
    setShowOverlay(false);
  }, [listType]);

  useEffect(() => {
    if (displayData.length === 0 || !scrollRef.current) return;
    const saved = sessionStorage.getItem(`scroll-${listType}`);
    const top = saved ? Number(saved) : 0;
    scrollRef.current.scrollTop = top;
    lastScrollTopRef.current = top;
    lastScrollIndexRef.current = Math.floor(top / ITEM_HEIGHT);
    setScrollTop(top);

    return () => {
      if (scrollSaveTimeoutRef.current !== null) {
        window.clearTimeout(scrollSaveTimeoutRef.current);
        scrollSaveTimeoutRef.current = null;
        sessionStorage.setItem(`scroll-${listType}`, String(lastScrollTopRef.current));
      }
    };
  }, [displayData.length, listType]);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const top = scrollRef.current.scrollTop;
    lastScrollTopRef.current = top;

    const scrollIndex = Math.floor(top / ITEM_HEIGHT);
    if (scrollIndex !== lastScrollIndexRef.current) {
      lastScrollIndexRef.current = scrollIndex;
      setScrollTop(top);
    }

    if (scrollSaveTimeoutRef.current !== null) {
      window.clearTimeout(scrollSaveTimeoutRef.current);
    }
    scrollSaveTimeoutRef.current = window.setTimeout(() => {
      sessionStorage.setItem(`scroll-${listType}`, String(lastScrollTopRef.current));
      scrollSaveTimeoutRef.current = null;
    }, 150);
  };

  const startIndex = Math.max(0, Math.floor(scrollTop / ITEM_HEIGHT) - BUFFER);
  const endIndex = Math.min(
    displayData.length - 1,
    Math.ceil((scrollTop + containerHeight) / ITEM_HEIGHT) + BUFFER
  );
  const visibleItems = displayData.slice(startIndex, endIndex + 1);
  const totalHeight = displayData.length * ITEM_HEIGHT;
  const paddingTop = startIndex * ITEM_HEIGHT;

  const sections = useMemo(() => {
    if (listType === "Numerical") {
      const groups: { label: string; index: number }[] = [];
      if (displayData.length > 0) {
        groups.push({ label: displayData[0]?.id ?? "1", index: 0 });
      }
      for (let i = 49; i < displayData.length; i += 50) {
        groups.push({ label: displayData[i]?.id ?? String(i + 1), index: i });
      }
      return groups;
    }
    if (listType === "Alphabetical") {
      const groups: { label: string; index: number }[] = [];
      let currentLetter = "";
      displayData.forEach((item, i) => {
        const letter = item.title[0]?.toUpperCase() ?? "#";
        if (letter !== currentLetter) {
          currentLetter = letter;
          groups.push({ label: letter, index: i });
        }
      });
      return groups;
    }
    return [];
  }, [displayData, listType]);

  const currentSectionIndex = useMemo(() => {
    if (sections.length === 0) return -1;
    const currentItem = Math.floor(scrollTop / ITEM_HEIGHT);
    for (let i = sections.length - 1; i >= 0; i--) {
      if (currentItem >= sections[i].index) return i;
    }
    return 0;
  }, [scrollTop, sections]);

  const jumpToSection = (index: number) => {
    if (!scrollRef.current) return;
    const pos = index * ITEM_HEIGHT;
    scrollRef.current.scrollTop = pos;
    lastScrollTopRef.current = pos;
    lastScrollIndexRef.current = index;
    setScrollTop(pos);
  };

  return (
    <div className="flex grow h-full overflow-hidden relative">
      {/* Song list — full width */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 bg-white relative z-10 py-4 mt-2 rounded-t-2xl h-full overflow-y-auto scrollbar-hidden"
      >
        <ul
          key={listType}
          className="list-view-enter"
          style={{ height: totalHeight, position: "relative" }}
        >
          <div style={{ paddingTop }}>
            {visibleItems.map((ele, idx) => (
              <ListItem
                key={ele.id + ele.title}
                title={ele.title}
                id={ele.id}
                even={(startIndex + idx) % 2 === 0}
                addBookmark={addBookmark}
                removeBookmark={removeBookmark}
                isBookmark={isBookmark(Number(ele.id))}
              />
            ))}
          </div>
        </ul>
      </div>

      {/* Floating active-section badge — click to open overlay */}
      {settings.groupSelection && sections.length > 0 && currentSectionIndex >= 0 && (
        <button
          aria-label="Open section navigator"
          onClick={() => setShowOverlay(true)}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-[#1a2535]/90 backdrop-blur-sm rounded-l-xl px-2 py-2 shadow-xl cursor-pointer"
        >
          <span className="text-white text-[11px] font-bold leading-none block">
            {sections[currentSectionIndex].label}
          </span>
        </button>
      )}

      {/* Section navigation overlay */}
      {settings.groupSelection && showOverlay && sections.length > 0 && (
        <div
          className="absolute inset-x-0 bottom-0 top-2 z-30 flex items-center justify-center bg-black/55 backdrop-blur-sm rounded-t-2xl"
          onClick={() => setShowOverlay(false)}
        >
          <div
            className="bg-[#1a2535] rounded-2xl p-5 mx-4 w-full max-w-xs shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <p className="text-white text-sm font-semibold">
                {listType === "Numerical" ? "Jump to group" : "Jump to letter"}
              </p>
              <button
                onClick={() => setShowOverlay(false)}
                className="text-slate-400 hover:text-white text-xs w-6 h-6 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
              >
                ✕
              </button>
            </div>

            <div
              className={`grid gap-2 ${
                listType === "Alphabetical" ? "grid-cols-7" : "grid-cols-5"
              }`}
            >
              {sections.map((section, i) => {
                const active = currentSectionIndex === i;
                return (
                  <button
                    key={section.label}
                    onClick={() => {
                      jumpToSection(section.index);
                      setShowOverlay(false);
                    }}
                    className={`py-2.5 rounded-xl text-xs font-bold transition-all duration-150 ${
                      active
                        ? "bg-blue-500 text-white shadow-lg shadow-blue-500/30"
                        : "bg-[#2a3a50] text-slate-300 hover:bg-[#3a4d66] hover:text-white"
                    }`}
                  >
                    {section.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListView;
