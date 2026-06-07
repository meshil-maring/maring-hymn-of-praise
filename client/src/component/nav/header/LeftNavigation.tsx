import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import Button from "./Button";
import Settings from "./Settings";

const GearIcon = () => (
  <svg
    width={20}
    height={20}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const LightbulbIcon = () => (
  <svg
    width={20}
    height={20}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9 21h6" />
    <path d="M12 3a6 6 0 0 1 6 6c0 2.22-1.21 4.16-3 5.2V17H9v-2.8C7.21 13.16 6 11.22 6 9a6 6 0 0 1 6-6z" />
  </svg>
);

const PencilIcon = () => (
  <svg
    width={20}
    height={20}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const HistoryIcon = () => (
  <svg
    width={20}
    height={20}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="12 8 12 12 14 14" />
    <path d="M3.05 11a9 9 0 1 1 .5 4" />
    <polyline points="3 16 3 11 8 11" />
  </svg>
);

const LogOutIcon = () => (
  <svg
    width={20}
    height={20}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

const LeftNavigation = ({ navigateHandler }: any) => {
  const [settingsOpen, setSettingsOpen] = useState(false);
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
        className="w-full absolute z-80 h-full top-0 left-0 bg-[#fffa]"
      >
        <div
          className="w-3/4 bg-bg-white2 h-full p-4 flex flex-col justify-between"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top section */}
          {user ? (
            <div className="flex flex-col gap-2">
              {/* user card */}
              <div className="px-3 py-3 bg-blue-950/5 rounded-xl">
                <p className="text-sm font-semibold text-blue-950">{user.name}</p>
                <p className="text-[11px] text-gray-500 mt-0.5">{user.email}</p>
              </div>

              {/* contribute section */}
              <div className="mt-1">
                <p className="text-xs font-semibold text-gray-400 px-3 mb-1 uppercase tracking-wide">
                  Contribute
                </p>
                <button
                  onClick={() => handleNav("/home")}
                  className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors w-full"
                >
                  <PencilIcon />
                  Edit Songs
                </button>
                <button
                  onClick={() => handleNav("/contribute")}
                  className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors w-full"
                >
                  <HistoryIcon />
                  My Contributions
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Button title={"Sign up"} url="/signup" />
              <Button title={"Log in"} url="/login" variant="outline" />
            </div>
          )}

          {/* Bottom section */}
          <div className="flex flex-col gap-1">
            <div className="mb-1">
              <p className="text-xs font-semibold text-gray-400 px-3 mb-1 uppercase tracking-wide">
                Learn
              </p>
              <button
                onClick={handleTutorial}
                className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors w-full"
              >
                <LightbulbIcon />
                Tutorial
              </button>
            </div>

            <button
              onClick={() => setSettingsOpen(true)}
              className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors w-full"
            >
              <GearIcon />
              Settings
            </button>

            {user && (
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors w-full"
              >
                <LogOutIcon />
                Log out
              </button>
            )}
          </div>
        </div>
      </div>

      {settingsOpen && <Settings onClose={() => setSettingsOpen(false)} />}
    </>
  );
};

export default LeftNavigation;
