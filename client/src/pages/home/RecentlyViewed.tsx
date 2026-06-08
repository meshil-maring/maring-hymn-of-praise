import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Back from "../../assets/icons/back";

type RecentItem = { id: number; title: string; viewedAt: number };

const RecentlyViewed = ({ onClose }: { onClose: () => void }) => {
  const [items, setItems] = useState<RecentItem[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const raw = localStorage.getItem("recentlyViewed");
      if (raw) setItems(JSON.parse(raw));
    } catch {}
  }, []);

  const clearAll = () => {
    localStorage.removeItem("recentlyViewed");
    setItems([]);
  };

  return (
    <div className="bg-bg-white2 flex flex-col h-screen w-full absolute top-0 left-0 z-40">
      <nav className="bg-bg-light flex p-3 w-full items-center">
        <button onClick={onClose}>
          <Back fill="currentColor" />
        </button>
        <p className="flex-1 text-center text-active font-semibold">Recently Viewed</p>
        {items.length > 0 && (
          <button onClick={clearAll} className="text-xs text-gray-400 px-2">
            Clear
          </button>
        )}
      </nav>

      <div className="p-3 flex-1 overflow-auto">
        {items.length === 0 ? (
          <p className="text-center text-gray-400 mt-10 text-sm">No history yet</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {items.map((item) => (
              <div key={item.id} className="w-full flex flex-col gap-2">
                <button
                  onClick={() => {
                    onClose();
                    navigate(`/song/${item.id}`);
                  }}
                  className="flex gap-3 items-center w-full"
                >
                  <p className="bg-yellow h-9 w-9 flex justify-center items-center rounded-full shrink-0 font-bold text-black">
                    {item.id}
                  </p>
                  <div className="flex flex-col items-start text-left">
                    <p className="text-active text-sm">{item.title || `Hymn #${item.id}`}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(item.viewedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </button>
                <hr className="w-[80%] border-gray-200 self-center" />
              </div>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default RecentlyViewed;
