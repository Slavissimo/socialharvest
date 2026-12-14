import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { INITIAL_DOWNLOADS, type Download } from "../data/mockData";
import { load, save } from "../lib/storage";

export type Profile = { name: string; email: string };
export type Theme = "light" | "dark";

type AppState = {
  downloads: Download[];
  addDownload: (download: Download) => void;
  recordExport: (id: string) => void;
  profile: Profile;
  updateProfile: (profile: Profile) => void;
  theme: Theme;
  toggleTheme: () => void;
};

const DEFAULT_PROFILE: Profile = {
  name: "Anna Nováková",
  email: "anna.novakova@student.example.sk",
};

const AppContext = createContext<AppState | null>(null);

function initialTheme(): Theme {
  const saved = (() => {
    try {
      return localStorage.getItem("socialharvest:theme");
    } catch {
      return null;
    }
  })();
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Stav aplikácie zdieľaný medzi stránkami: stiahnuté príspevky, profil a téma. Ukladá sa do prehliadača. */
export function AppProvider({ children }: { children: ReactNode }) {
  const [downloads, setDownloads] = useState<Download[]>(() =>
    load("downloads", INITIAL_DOWNLOADS),
  );
  const [profile, setProfile] = useState<Profile>(() => load("profile", DEFAULT_PROFILE));
  const [theme, setTheme] = useState<Theme>(initialTheme);

  useEffect(() => save("downloads", downloads), [downloads]);
  useEffect(() => save("profile", profile), [profile]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("socialharvest:theme", theme);
    } catch {
      // bez uloženia
    }
  }, [theme]);

  const addDownload = useCallback((download: Download) => {
    setDownloads((current) => [download, ...current.filter((item) => item.id !== download.id)]);
  }, []);

  const recordExport = useCallback((id: string) => {
    setDownloads((current) =>
      current.map((item) => (item.id === id ? { ...item, exports: item.exports + 1 } : item)),
    );
  }, []);

  const value = useMemo<AppState>(
    () => ({
      downloads,
      addDownload,
      recordExport,
      profile,
      updateProfile: setProfile,
      theme,
      toggleTheme: () => setTheme((current) => (current === "dark" ? "light" : "dark")),
    }),
    [downloads, addDownload, recordExport, profile, theme],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp musí byť použitý vnútri AppProvider");
  return context;
}
