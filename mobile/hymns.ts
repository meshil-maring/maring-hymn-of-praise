import hymnIndex from "../client/public/index.json";
import topicalIndex from "../client/public/topical_index.json";

export type Hymn = {
  id: string;
  title: string;
};

export const TABS = ["Numerical", "Alphabetical", "Topical Index"] as const;
export type Tab = (typeof TABS)[number];

export const NUMERICAL_HYMNS: Hymn[] = [...hymnIndex].sort((a, b) =>
  a.id.localeCompare(b.id)
);

export const ALPHABETICAL_HYMNS: Hymn[] = [...NUMERICAL_HYMNS].sort((a, b) =>
  a.title.localeCompare(b.title)
);

export const TOPICAL_HYMNS: Hymn[] = topicalIndex.flatMap((category) =>
  category.list.map((hymn) => ({
    id: String(hymn.id).padStart(3, "0"),
    title: hymn.title.toUpperCase(),
  }))
);
