import { useSettings } from "../../../context/SettingsContext";

const Toggle = ({
  value,
  onChange,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
}) => (
  <button
    onClick={() => onChange(!value)}
    className={`relative flex-none w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${
      value ? "bg-active" : "bg-gray-300"
    }`}
  >
    <span
      className={`absolute top-1 left-0 w-4 h-4 bg-white rounded-full shadow-md transition-transform duration-200 ${
        value ? "translate-x-6" : "translate-x-1"
      }`}
    />
  </button>
);

const SettingRow = ({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) => (
  <div className="flex items-center justify-between py-3.5 border-b border-gray-100">
    <div className="mr-4">
      <p className="text-sm font-medium text-gray-900">{label}</p>
      <p className="text-xs text-gray-400 mt-0.5">{description}</p>
    </div>
    <Toggle value={value} onChange={onChange} />
  </div>
);

const Settings = ({ onClose }: { onClose: () => void }) => {
  const { settings, updateSetting } = useSettings();

  return (
    <div
      className="fixed inset-0 z-200 bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl max-h-[85dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-gray-200 rounded-full" />
        </div>

        <div className="flex items-center justify-between px-5 pt-2 pb-3">
          <h2 className="text-base font-bold">Settings</h2>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-full bg-gray-100 text-gray-500 text-xs"
          >
            ✕
          </button>
        </div>

        <div className="px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
          <SettingRow
            label="Search History"
            description="Remember and show recent searches"
            value={settings.searchHistory}
            onChange={(v) => updateSetting("searchHistory", v)}
          />

          <SettingRow
            label="Group Navigation"
            description="Show section jump badge on the song list"
            value={settings.groupSelection}
            onChange={(v) => updateSetting("groupSelection", v)}
          />

          <SettingRow
            label="Zoom Control"
            description="Show font size button on song pages"
            value={settings.zoomFeature}
            onChange={(v) => updateSetting("zoomFeature", v)}
          />

          {/* Default Font Size */}
          <div className="flex items-center justify-between py-3.5 border-b border-gray-100">
            <div className="mr-4">
              <p className="text-sm font-medium text-gray-900">Default Font Size</p>
              <p className="text-xs text-gray-400 mt-0.5">
                Starting size for song lyrics (8–24)
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  updateSetting(
                    "defaultFontSize",
                    Math.max(8, settings.defaultFontSize - 1)
                  )
                }
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-lg font-medium text-gray-600"
              >
                −
              </button>
              <span className="w-6 text-center text-sm font-bold tabular-nums">
                {settings.defaultFontSize}
              </span>
              <button
                onClick={() =>
                  updateSetting(
                    "defaultFontSize",
                    Math.min(24, settings.defaultFontSize + 1)
                  )
                }
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-lg font-medium text-gray-600"
              >
                +
              </button>
            </div>
          </div>

          {/* Search Default Type */}
          <div className="flex items-center justify-between py-3.5">
            <div className="mr-4">
              <p className="text-sm font-medium text-gray-900">Search Default</p>
              <p className="text-xs text-gray-400 mt-0.5">
                Input mode when opening search
              </p>
            </div>
            <div className="flex bg-gray-100 rounded-full p-0.5">
              <button
                onClick={() => updateSetting("searchDefaultType", "text")}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                  settings.searchDefaultType === "text"
                    ? "bg-active text-white shadow-sm"
                    : "text-gray-500"
                }`}
              >
                Alphabet
              </button>
              <button
                onClick={() => updateSetting("searchDefaultType", "number")}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                  settings.searchDefaultType === "number"
                    ? "bg-active text-white shadow-sm"
                    : "text-gray-500"
                }`}
              >
                Number
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
