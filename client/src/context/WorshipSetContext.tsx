import { createContext, useContext, useState } from "react";

export interface WorshipSet {
  id: string;
  name: string;
  hymns: { id: number; title: string }[];
  createdAt: number;
}

interface WorshipSetContextType {
  sets: WorshipSet[];
  activeSetId: string | null;
  createSet: (name: string) => string;
  deleteSet: (id: string) => void;
  addHymnToSet: (setId: string, hymn: { id: number; title: string }) => void;
  removeHymnFromSet: (setId: string, hymnId: number) => void;
  moveHymn: (setId: string, from: number, to: number) => void;
  activateSet: (id: string | null) => void;
  isInSet: (setId: string, hymnId: number) => boolean;
}

const STORAGE_KEY = "worshipSets";

function load(): WorshipSet[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

const WorshipSetContext = createContext<WorshipSetContextType>({} as WorshipSetContextType);

export const WorshipSetProvider = ({ children }: { children: React.ReactNode }) => {
  const [sets, setSets] = useState<WorshipSet[]>(load);
  const [activeSetId, setActiveSetId] = useState<string | null>(null);

  const persist = (next: WorshipSet[]) => {
    setSets(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const createSet = (name: string): string => {
    const id = crypto.randomUUID();
    persist([...sets, { id, name, hymns: [], createdAt: Date.now() }]);
    return id;
  };

  const deleteSet = (id: string) => {
    persist(sets.filter((s) => s.id !== id));
    if (activeSetId === id) setActiveSetId(null);
  };

  const addHymnToSet = (setId: string, hymn: { id: number; title: string }) => {
    persist(
      sets.map((s) =>
        s.id === setId && !s.hymns.find((h) => h.id === hymn.id)
          ? { ...s, hymns: [...s.hymns, hymn] }
          : s
      )
    );
  };

  const removeHymnFromSet = (setId: string, hymnId: number) => {
    persist(
      sets.map((s) =>
        s.id === setId ? { ...s, hymns: s.hymns.filter((h) => h.id !== hymnId) } : s
      )
    );
  };

  const moveHymn = (setId: string, from: number, to: number) => {
    persist(
      sets.map((s) => {
        if (s.id !== setId) return s;
        const h = [...s.hymns];
        const [item] = h.splice(from, 1);
        h.splice(to, 0, item);
        return { ...s, hymns: h };
      })
    );
  };

  const isInSet = (setId: string, hymnId: number) =>
    sets.find((s) => s.id === setId)?.hymns.some((h) => h.id === hymnId) ?? false;

  return (
    <WorshipSetContext.Provider
      value={{
        sets,
        activeSetId,
        createSet,
        deleteSet,
        addHymnToSet,
        removeHymnFromSet,
        moveHymn,
        activateSet: setActiveSetId,
        isInSet,
      }}
    >
      {children}
    </WorshipSetContext.Provider>
  );
};

export const useWorshipSets = () => useContext(WorshipSetContext);
