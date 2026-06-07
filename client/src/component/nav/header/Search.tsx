import { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";

import CloseIcon from "../../../assets/icons/close";
import ChangeToAIcon from "../../../assets/icons/changeToA";
import ChangeToNIcon from "../../../assets/icons/changeToN";
import SearchIcon from "../../../assets/icons/search";
import { useSettings } from "../../../context/SettingsContext";

const HISTORY_KEY = "searchHistory";
const MAX_HISTORY = 8;
const RV_KEY = "recentlyViewed";

const Search = ({ searchClickHandler }: any) => {
  const { settings } = useSettings();
  const [searchInput, setSearchInput] = useState<string>("");
  const [inputType, setInputType] = useState<string>(settings.searchDefaultType);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    if (!settings.searchHistory) return [];
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    } catch {
      return [];
    }
  });
  const [indexData, setIndexData] = useState<{ id: string; title: string }[]>([]);
  const [recentlyViewed] = useState<{ id: number; title: string }[]>(() => {
    try { return JSON.parse(localStorage.getItem(RV_KEY) || "[]"); } catch { return []; }
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("/index.json")
      .then((res) => res.json())
      .then((data) => setIndexData(data))
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    inputRef.current?.focus();
  }, [inputType]);

  const [debouncedInput, setDebouncedInput] = useState(searchInput);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedInput(searchInput), 200);
    return () => clearTimeout(timer);
  }, [searchInput]);

  function searchHandler(e: React.ChangeEvent<HTMLInputElement>) {
    setSearchInput(e.target.value);
  }

  const searchFound = useMemo(() => {
    if (!debouncedInput.trim() || !indexData.length) return [];
    const inputValue = debouncedInput.toLowerCase();
    if (inputType === "text") {
      return indexData.filter(
        (data) =>
          data.title.toLowerCase().includes(inputValue) ||
          data.id.includes(inputValue)
      );
    }
    return indexData.filter((data) => data.id.includes(inputValue));
  }, [debouncedInput, inputType, indexData]);

  function inputTypeHandler() {
    setInputType((prev) => (prev === "text" ? "number" : "text"));
    setSearchInput("");
  }

  function clearInputHandler() {
    setSearchInput("");
  }

  const clearHistory = () => {
    setRecentSearches([]);
    localStorage.removeItem(HISTORY_KEY);
  };

  const removeHistoryItem = (term: string) => {
    const updated = recentSearches.filter((h) => h !== term);
    setRecentSearches(updated);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  };

  const saveHistory = (query: string) => {
    const trimmed = query.trim();
    if (!settings.searchHistory || !trimmed) return;
    const updated = [
      trimmed,
      ...recentSearches.filter((h) => h !== trimmed),
    ].slice(0, MAX_HISTORY);
    setRecentSearches(updated);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  };

  const navigateSong = (id: string | number) => {
    saveHistory(debouncedInput);
    navigate(`/song/${id}`);
    searchClickHandler();
  };

  const highlightMatch = useMemo(() => {
    return (text: string) => {
      if (!debouncedInput) return text;
      const regex = new RegExp(`(${debouncedInput})`, "gi");
      return text.replace(
        regex,
        '<span class="bg-yellow-200 text-black font-semibold">$1</span>'
      );
    };
  }, [debouncedInput]);

  const renderContent = () => {
    if (!debouncedInput.trim()) {
      if (settings.searchHistory && recentSearches.length > 0) {
        return (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-gray-400 font-medium">Recent</p>
              <button
                onClick={clearHistory}
                className="text-xs text-active font-medium"
              >
                Clear
              </button>
            </div>
            <ul className="flex flex-col gap-1">
              {recentSearches.map((term, i) => (
                <li key={i}>
                  <div className="flex items-center">
                    <button
                      onClick={() => setSearchInput(term)}
                      className="flex items-center gap-3 flex-1 py-2 text-left"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="text-gray-400 flex-none"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      <span className="text-sm text-gray-700">{term}</span>
                    </button>
                    <button
                      onClick={() => removeHistoryItem(term)}
                      className="p-2 text-gray-400"
                    >
                      <CloseIcon />
                    </button>
                  </div>
                  {i < recentSearches.length - 1 && (
                    <hr className="w-full border-gray-100" />
                  )}
                </li>
              ))}
            </ul>
          </div>
        );
      }
      if (recentlyViewed.filter((r) => r.title).length > 0) {
        return (
          <div className="mt-4">
            <p className="text-xs text-gray-400 font-medium mb-2">Recently Viewed</p>
            <ul className="flex flex-col gap-1">
              {recentlyViewed.filter((r) => r.title).slice(0, 5).map((item, i) => (
                <li key={i}>
                  <button
                    onClick={() => navigateSong(item.id)}
                    className="flex items-center gap-3 w-full py-2 text-left"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-400 flex-none">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                    </svg>
                    <span className="bg-yellow h-6 w-6 flex justify-center items-center rounded-full text-xs font-bold flex-none">
                      {String(item.id).padStart(3, "0")}
                    </span>
                    <span className="text-sm text-gray-700 truncate">{item.title}</span>
                  </button>
                  {i < Math.min(recentlyViewed.filter((r) => r.title).length, 5) - 1 && (
                    <hr className="w-full border-gray-100" />
                  )}
                </li>
              ))}
            </ul>
          </div>
        );
      }

      return null;
    }

    return (
      <ul className="mt-4 flex flex-col items-center gap-2 overflow-y-auto scrollbar-hidden">
        {searchFound.map((items, index) => (
          <li
            className="w-full flex flex-col gap-2 justify-center items-center"
            key={index}
          >
            <button
              onClick={() => navigateSong(items.id)}
              className="flex w-full gap-3 items-center"
            >
              <p className="bg-yellow h-9 w-9 flex justify-center items-center rounded-full shrink-0 text-md font-bold">
                {items.id}
              </p>
              <p
                dangerouslySetInnerHTML={{
                  __html: highlightMatch(items.title),
                }}
              />
              <span className="ml-auto">
                <SearchIcon />
              </span>
            </button>
            <hr className="w-[80%] border-gray-300" />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="absolute h-screen w-full bg-bg-light z-20 top-0 right-0 px-4 py-5 flex flex-col">
      <div className="flex gap-2 h-10">
        {searchInput.length ? (
          <button
            className="bg-white rounded-full p-2 justify-center items-center shadow"
            onClick={searchClickHandler}
          >
            <CloseIcon />
          </button>
        ) : null}

        <div className="flex w-full items-center pl-2 rounded-full bg-white gap-2 shadow">
          <button
            onClick={inputTypeHandler}
            className="bg-active text-white rounded-full px-2 py-1 flex justify-center items-center gap-1"
          >
            {inputType === "text" ? (
              <>
                <label>Alph</label>
                <ChangeToNIcon fill="white" size={16} />
              </>
            ) : (
              <>
                <label>Num</label>
                <ChangeToAIcon fill="white" size={16} />
              </>
            )}
          </button>

          <input
            className="w-full mr-2 border-none focus:outline-none pr-2"
            max={inputType === "number" ? 461 : undefined}
            min={inputType === "number" ? 0 : undefined}
            ref={inputRef}
            onChange={searchHandler}
            value={searchInput}
            name="search"
            placeholder="Search..."
            type={inputType}
          />

          {searchInput.length ? (
            <button onClick={clearInputHandler} className="pr-3">
              Clear
            </button>
          ) : null}
        </div>

        {!searchInput.length && (
          <button
            className="bg-white rounded-full p-2 justify-center items-center shadow"
            onClick={searchClickHandler}
          >
            <CloseIcon />
          </button>
        )}
      </div>

      {renderContent()}
    </div>
  );
};

export default Search;
