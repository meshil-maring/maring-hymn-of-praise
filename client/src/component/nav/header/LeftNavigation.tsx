import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import Button from "./Button";
import Settings from "./Settings";
import RecentlyViewed from "../../../pages/home/RecentlyViewed";
import WorshipSets from "../../../pages/home/WorshipSets";


const GearIcon = () => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const LightbulbIcon = () => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21h6" />
    <path d="M12 3a6 6 0 0 1 6 6c0 2.22-1.21 4.16-3 5.2V17H9v-2.8C7.21 13.16 6 11.22 6 9a6 6 0 0 1 6-6z" />
  </svg>
);

const PencilIcon = () => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const HistoryIcon = () => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="12 8 12 12 14 14" />
    <path d="M3.05 11a9 9 0 1 1 .5 4" />
    <polyline points="3 16 3 11 8 11" />
  </svg>
);

const LogOutIcon = () => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

const BellIcon = () => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

const TrophyIcon = () => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="8 17 12 21 16 17" />
    <line x1="12" y1="12" x2="12" y2="21" />
    <path d="M20.88 18.09A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.29" />
  </svg>
);

const ClockIcon = () => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const PlaylistIcon = () => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6" />
    <line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" />
    <line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
);

const NEW_UPDATES_COUNT = 4;

function initials(name: string) {
  const parts = name.trim().split(" ");
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

const NavDivider = () => (
  <div className="h-px bg-gray-100 mx-1 my-1" />
);

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[10px] font-bold text-gray-400 px-2 mb-1 uppercase tracking-widest">
    {children}
  </p>
);

const NavButton = ({
  onClick,
  icon,
  label,
  danger,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  danger?: boolean;
}) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors w-full ${
      danger
        ? "text-red-500 hover:bg-red-50"
        : "text-gray-700 hover:bg-gray-100"
    }`}
  >
    <span className={danger ? "text-red-400" : "text-gray-400"}>{icon}</span>
    {label}
  </button>
);

const LeftNavigation = ({ navigateHandler }: any) => {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [recentOpen, setRecentOpen] = useState(false);
  const [setsOpen, setSetsOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleTutorial = () => {
    navigateHandler();
    navigate("/song/1?tutorial=true");
  };

  const handleNav = (path: string) => {
    navigateHandler();
    navigate(path);
  };

  const handleLogout = () => {
    logout();
    navigateHandler();
  };

  return (
    <>
      <div
        onClick={navigateHandler}
        className="w-full absolute z-80 h-full top-0 left-0 bg-black/30"
      >
        <div
          className="w-3/4 bg-bg-white2 h-full pt-5 px-3 pb-[max(1rem,env(safe-area-inset-bottom))] flex flex-col justify-between"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Scrollable top area */}
          <div className="flex flex-col gap-1 overflow-y-auto min-h-0">

            {/* Auth section */}
            {user ? (
              <div className="mb-1">
                {/* User card */}
                <div className="flex items-center gap-3 px-3 py-3 bg-blue-950/5 rounded-xl mb-2">
                  <div className="w-9 h-9 rounded-full bg-blue-950/10 flex items-center justify-center flex-none">
                    <span className="text-xs font-bold text-blue-950">
                      {initials(user.user_metadata?.name ?? user.email ?? "?")}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-blue-950 truncate">{user.user_metadata?.name ?? user.email}</p>
                    <p className="text-[11px] text-gray-400 truncate">{user.email}</p>
                  </div>
                </div>

                <SectionLabel>Contribute</SectionLabel>
                <NavButton onClick={() => handleNav("/home")} icon={<PencilIcon />} label="Edit Songs" />
                <NavButton onClick={() => handleNav("/contribute")} icon={<HistoryIcon />} label="My Contributions" />
              </div>
            ) : (
              <div className="flex flex-col gap-2 mb-1 px-1">
                <Button title="Sign up" url="/signup" />
                <Button title="Log in" url="/login" variant="outline" />
              </div>
            )}

            <NavDivider />

            {/* Discover section */}
            <div className="pt-1 pb-1">
              <SectionLabel>Discover</SectionLabel>

              {/* New Updates button with badge */}
              <button
                onClick={() => handleNav("/updates")}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors w-full text-gray-700 hover:bg-gray-100"
              >
                <span className="text-gray-400"><BellIcon /></span>
                <span className="flex-1 text-left">New Updates</span>
                {NEW_UPDATES_COUNT > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-blue-500 text-white flex-none">
                    {NEW_UPDATES_COUNT}
                  </span>
                )}
              </button>

              <NavButton
                onClick={() => handleNav("/contributors")}
                icon={<TrophyIcon />}
                label="Top Contributors"
              />

              <NavButton
                onClick={() => setRecentOpen(true)}
                icon={<ClockIcon />}
                label="Recently Viewed"
              />

              <NavButton
                onClick={() => setSetsOpen(true)}
                icon={<PlaylistIcon />}
                label="Worship Sets"
              />
            </div>
          </div>

          {/* Bottom section — fixed */}
          <div className="flex flex-col gap-0.5 pt-2">
            <NavDivider />
            <NavButton onClick={handleTutorial} icon={<LightbulbIcon />} label="Tutorial" />
            <NavButton onClick={() => setSettingsOpen(true)} icon={<GearIcon />} label="Settings" />
            {user && (
              <NavButton onClick={handleLogout} icon={<LogOutIcon />} label="Log out" danger />
            )}
          </div>
        </div>
      </div>

      {settingsOpen && <Settings onClose={() => setSettingsOpen(false)} />}
      {recentOpen && <RecentlyViewed onClose={() => setRecentOpen(false)} />}
      {setsOpen && <WorshipSets onClose={() => setSetsOpen(false)} />}
    </>
  );
};

export default LeftNavigation;
