import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

type Status = "accepted" | "rejected" | "pending";

const DUMMY_HISTORY: {
  id: number;
  songNumber: number;
  songTitle: string;
  date: string;
  status: Status;
}[] = [
  { id: 1, songNumber: 23, songTitle: "Nangna Pathingna", date: "2026-06-01", status: "pending" },
  { id: 2, songNumber: 45, songTitle: "Dunpuya Laakna", date: "2026-05-20", status: "accepted" },
  { id: 3, songNumber: 12, songTitle: "Pathingna Laa", date: "2026-05-10", status: "rejected" },
  { id: 4, songNumber: 78, songTitle: "Siamsin Laa", date: "2026-04-28", status: "accepted" },
  { id: 5, songNumber: 31, songTitle: "Maring Mathangna", date: "2026-04-15", status: "pending" },
];

const statusStyle: Record<Status, string> = {
  accepted: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-600",
  pending: "bg-yellow-100 text-yellow-700",
};

const BackIcon = () => (
  <svg
    width={20}
    height={20}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const ContributeHistory = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const counts = DUMMY_HISTORY.reduce(
    (acc, item) => ({ ...acc, [item.status]: acc[item.status] + 1 }),
    { accepted: 0, rejected: 0, pending: 0 } as Record<Status, number>
  );

  return (
    <div className="min-h-screen bg-bg-light flex flex-col">
      <div className="flex items-center px-4 py-3 bg-bg-white2">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-full hover:bg-black/10 transition-colors"
        >
          <BackIcon />
        </button>
        <h1 className="text-sm font-semibold text-primary ml-2">My Contributions</h1>
      </div>

      <div className="flex flex-col gap-4 px-4 py-5 max-w-lg mx-auto w-full">
        {/* user card */}
        <div className="bg-white rounded-2xl shadow-sm p-4 flex flex-col gap-0.5">
          <p className="text-base font-semibold text-primary">{user?.name}</p>
          <p className="text-xs text-gray-400">{user?.email}</p>
        </div>

        {/* summary */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-xl shadow-sm p-3 flex flex-col items-center gap-1">
            <span className="text-lg font-bold text-green-600">{counts.accepted}</span>
            <span className="text-[10px] text-gray-400 uppercase tracking-wide">Accepted</span>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-3 flex flex-col items-center gap-1">
            <span className="text-lg font-bold text-yellow-500">{counts.pending}</span>
            <span className="text-[10px] text-gray-400 uppercase tracking-wide">Pending</span>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-3 flex flex-col items-center gap-1">
            <span className="text-lg font-bold text-red-500">{counts.rejected}</span>
            <span className="text-[10px] text-gray-400 uppercase tracking-wide">Rejected</span>
          </div>
        </div>

        {/* history list */}
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide px-1">
            History
          </p>
          {DUMMY_HISTORY.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl shadow-sm px-4 py-3 flex items-center justify-between"
            >
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-blue-950 bg-blue-950/8 px-2 py-0.5 rounded">
                    #{item.songNumber}
                  </span>
                  <span className="text-sm font-medium text-gray-800">{item.songTitle}</span>
                </div>
                <span className="text-[10px] text-gray-400">{item.date}</span>
              </div>
              <span
                className={`text-[10px] font-semibold px-2.5 py-1 rounded-full capitalize ${statusStyle[item.status]}`}
              >
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ContributeHistory;
