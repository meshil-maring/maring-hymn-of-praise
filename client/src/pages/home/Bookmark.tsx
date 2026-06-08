import { useState, useMemo } from "react";
import Back from "../../assets/icons/back";
import BookmarkList from "../../component/nav/header/BookmarkList";
import { useBookmarks } from "../../context/BookmarkContext";

type SortKey = "date" | "alpha" | "number";
type SortDir = "asc" | "desc";

type BookmarkItems = {
  id: number;
  title: string;
  addedAt?: number;
};

const Bookmark = ({ bookmark }: any) => {
  const { removeBookmark, bookmarks } = useBookmarks();
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const handleFilter = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const sortedBookmarks = useMemo(() => {
    const list = [...(bookmarks as BookmarkItems[])];
    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "alpha") {
        cmp = a.title.localeCompare(b.title);
      } else if (sortKey === "number") {
        cmp = a.id - b.id;
      } else {
        cmp = (a.addedAt ?? 0) - (b.addedAt ?? 0);
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [bookmarks, sortKey, sortDir]);

  const filterLabel = (key: SortKey, label: string) => {
    const active = sortKey === key;
    const arrow = sortDir === "asc" ? "↑" : "↓";
    return (
      <button
        onClick={() => handleFilter(key)}
        className={`px-3 py-1 rounded-full text-sm font-semibold border transition-colors ${
          active
            ? "bg-yellow text-black border-yellow"
            : "bg-transparent text-active border-gray-300"
        }`}
      >
        {label} {active ? arrow : ""}
      </button>
    );
  };

  return (
    <div className="bg-white flex justify-start h-screen w-full absolute top-0 right-0 z-30 text-yellow flex-col">
      <nav className="bg-bg-light flex p-3 w-full">
        <button onClick={() => bookmark()}>
          <Back fill="currentColor" />
        </button>
        <p className="text-center w-full text-active">My Bookmark</p>
        <p className="text-transparent font-black">.</p>
      </nav>

      <div className="flex gap-2 px-3 pt-3">
        {filterLabel("date", "Date")}
        {filterLabel("alpha", "Alpha")}
        {filterLabel("number", "Number")}
      </div>

      <div className="p-3 h-full flex justify-center overflow-auto">
        {sortedBookmarks.length !== 0 ? (
          <ul className="flex w-full self-start flex-col gap-2">
            {sortedBookmarks.map((items: BookmarkItems, key) => (
              <BookmarkList
                key={key}
                id={Number(items.id)}
                title={items.title}
                removeBookmark={removeBookmark}
              />
            ))}
          </ul>
        ) : (
          <p className="text-active text-xl text-center">No bookmark</p>
        )}
      </div>
    </div>
  );
};

export default Bookmark;
