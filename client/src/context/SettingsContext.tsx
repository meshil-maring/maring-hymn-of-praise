import { createContext, useContext, useEffect, useState } from "react";

export interface AppSettings {
  searchHistory: boolean;
  groupSelection: boolean;
  zoomFeature: boolean;
  dailyHymn: boolean;
  defaultFontSize: number;
  searchDefaultType: "text" | "number";
  theme: "light" | "dark";
}

const defaults: AppSettings = {
  searchHistory: true,
  groupSelection: true,
  zoomFeature: true,
  dailyHymn: true,
  defaultFontSize: 14,
  searchDefaultType: "text",
  theme: "light",
};

const STORAGE_KEY = "appSettings";

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaults, ...JSON.parse(raw) };
  } catch {}
  return { ...defaults };
}

interface SettingsContextType {
  settings: AppSettings;
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
}

const SettingsContext = createContext<SettingsContextType>({
  settings: defaults,
  updateSetting: () => {},
});

export const SettingsProvider = ({ children }: { children: React.ReactNode }) => {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);

  // Apply / remove .dark class on <html>
  useEffect(() => {
    const html = document.documentElement;
    if (settings.theme === "dark") {
      html.classList.add("dark");
    } else {
      html.classList.remove("dark");
    }
  }, [settings.theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const updateSetting = <K extends keyof AppSettings>(
    key: K,
    value: AppSettings[K]
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSetting }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
