import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const MusicIcon = () => (
  <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 18V5l12-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />
  </svg>
);

const InboxIcon = () => (
  <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
  </svg>
);

const ShieldIcon = () => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const LogOutIcon = () => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

const ChevronRight = () => (
  <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

// Dummy stats — replace with real API data
const STATS = {
  totalSongs: 342,
  pendingContributions: 7,
  totalContributors: 24,
};

const AdminDashboard = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!sessionStorage.getItem("admin_session")) {
      navigate("/admin/login", { replace: true });
    }
  }, [navigate]);

  const handleLogout = () => {
    sessionStorage.removeItem("admin_session");
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-bg-light flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-bg-white2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-blue-950 flex items-center justify-center text-white">
            <ShieldIcon />
          </div>
          <div>
            <p className="text-sm font-bold text-primary leading-none">Admin Portal</p>
            <p className="text-[10px] text-gray-400 leading-none mt-0.5">Maring Hymn of Praise</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-red-500 hover:bg-red-50 text-xs font-medium transition-colors"
        >
          <LogOutIcon />
          Logout
        </button>
      </div>

      <div className="flex flex-col gap-4 px-4 py-5 max-w-lg mx-auto w-full">
        {/* Welcome */}
        <div>
          <h2 className="text-base font-bold text-primary">Dashboard</h2>
          <p className="text-xs text-gray-400 mt-0.5">Manage songs and contributions</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-xl shadow-sm p-3 flex flex-col items-center gap-1">
            <span className="text-xl font-bold text-blue-950">{STATS.totalSongs}</span>
            <span className="text-[10px] text-gray-400 uppercase tracking-wide text-center">Total Songs</span>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-3 flex flex-col items-center gap-1">
            <span className="text-xl font-bold text-yellow-500">{STATS.pendingContributions}</span>
            <span className="text-[10px] text-gray-400 uppercase tracking-wide text-center">Pending</span>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-3 flex flex-col items-center gap-1">
            <span className="text-xl font-bold text-green-600">{STATS.totalContributors}</span>
            <span className="text-[10px] text-gray-400 uppercase tracking-wide text-center">Contributors</span>
          </div>
        </div>

        {/* Nav cards */}
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide px-1">Manage</p>

          <button
            onClick={() => navigate("/admin/songs")}
            className="bg-white rounded-xl shadow-sm px-4 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors w-full"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-950/8 flex items-center justify-center text-blue-950">
                <MusicIcon />
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold text-primary">Songs</p>
                <p className="text-xs text-gray-400 mt-0.5">Browse and edit song lyrics</p>
              </div>
            </div>
            <ChevronRight />
          </button>

          <button
            onClick={() => navigate("/admin/contributions")}
            className="bg-white rounded-xl shadow-sm px-4 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors w-full"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center text-yellow-600">
                <InboxIcon />
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold text-primary">Contributions</p>
                <p className="text-xs text-gray-400 mt-0.5">Review incoming song edits</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {STATS.pendingContributions > 0 && (
                <span className="text-[10px] font-bold bg-yellow-500 text-white px-1.5 py-0.5 rounded-full">
                  {STATS.pendingContributions}
                </span>
              )}
              <ChevronRight />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
