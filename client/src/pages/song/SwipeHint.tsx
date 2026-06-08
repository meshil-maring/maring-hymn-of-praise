import { useEffect, useState } from "react";
import SearchIcon from "../../assets/icons/search";

const TUTORIAL_KEY = "swipe_tutorial_seen";

interface SwipeHintProps {
  open?: boolean;
  onClose?: () => void;
}

const SwipeHint = ({ open: controlledOpen, onClose }: SwipeHintProps = {}) => {
  const isControlled = controlledOpen !== undefined;
  const [visible, setVisible] = useState(false);

  // Auto-show once on first visit (uncontrolled mode)
  useEffect(() => {
    if (isControlled) return;
    const seen = localStorage.getItem(TUTORIAL_KEY);
    if (!seen) {
      const timer = setTimeout(() => setVisible(true), 700);
      return () => clearTimeout(timer);
    }
  }, [isControlled]);

  const isVisible = isControlled ? controlledOpen : visible;

  const dismiss = () => {
    if (isControlled) {
      onClose?.();
      return;
    }
    setVisible(false);
    localStorage.setItem(TUTORIAL_KEY, "1");
  };

  // Auto-dismiss after 7s
  useEffect(() => {
    if (!isVisible) return;
    const timer = setTimeout(dismiss, 7000);
    return () => clearTimeout(timer);
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <>
      <style>{`
        @keyframes swipe-demo {
          0%   { transform: translateX(-48px); opacity: 0; }
          15%  { transform: translateX(0px);   opacity: 1; }
          60%  { transform: translateX(110px); opacity: 1; }
          80%  { transform: translateX(110px); opacity: 0.6; }
          100% { transform: translateX(-48px); opacity: 0; }
        }
        .swipe-demo { animation: swipe-demo 2s ease-in-out infinite; }

        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .fade-in-up { animation: fade-in-up 0.4s ease forwards; }

        @keyframes trail-pulse {
          0%, 100% { opacity: 0.15; width: 0px; }
          50%       { opacity: 0.5;  width: 110px; }
        }
        .swipe-trail { animation: trail-pulse 2s ease-in-out infinite; }
      `}</style>

      <div
        onClick={dismiss}
        className="fixed inset-0 z-40 fade-in-up"
        style={{ background: "rgba(0,0,0,0.55)" }}
      >
        {/* Left-edge swipe zone highlight */}
        <div
          className="absolute left-0 top-0 h-full"
          style={{
            width: "20%",
            background:
              "linear-gradient(to right, rgba(255,215,0,0.18), transparent)",
            borderRight: "2px dashed rgba(255,215,0,0.4)",
          }}
        />

        {/* Animated search icon mimicking the swipe */}
        <div
          className="absolute flex items-center gap-1"
          style={{ top: "48%", left: 0 }}
        >
          <div
            className="swipe-trail absolute rounded-full"
            style={{
              left: 0,
              height: "3px",
              background: "#ffd700",
              top: "50%",
              transform: "translateY(-50%)",
            }}
          />
          <div
            className="swipe-demo rounded-full p-3 shadow-xl"
            style={{ background: "var(--color-active)" }}
          >
            <SearchIcon size={28} stroke="white" />
          </div>
        </div>

        {/* Hint card */}
        <div
          className="absolute left-1/2 fade-in-up flex flex-col items-center gap-1"
          style={{ top: "55%", transform: "translateX(-50%)" }}
        >
          <div
            className="rounded-2xl px-6 py-4 text-center shadow-2xl"
            style={{ background: "var(--color-bg-white2)", maxWidth: "220px" }}
          >
            <p className="font-bold text-sm" style={{ color: "var(--color-primary)" }}>
              Swipe to Search
            </p>
            <p className="text-xs mt-1 text-gray-500">
              Drag from the left edge to open the search panel
            </p>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              dismiss();
            }}
            className="mt-3 rounded-full px-8 py-2.5 text-sm font-semibold shadow-lg"
            style={{ background: "var(--color-active)", color: "#fff" }}
          >
            Got it
          </button>
        </div>
      </div>
    </>
  );
};

export default SwipeHint;
