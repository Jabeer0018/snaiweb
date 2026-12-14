export interface BookmarkItem {
  id: string;
  type: "topic" | "command" | "question";
  title: string;
  subtitle?: string;
  href: string;
  savedAt: string;
}

export interface ReadingProgressItem {
  id: string; // e.g. "moduleSlug/topicSlug"
  title: string;
  moduleTitle: string;
  href: string;
  completed: boolean;
  lastVisitedAt: string;
}

const BOOKMARKS_KEY = "snai_bookmarks_v1";
const PROGRESS_KEY = "snai_progress_v1";
const THEME_KEY = "snai-theme";

export function getBookmarks(): BookmarkItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY);
    const list = raw && JSON.parse(raw);
    return Array.isArray(list)
      ? list.filter(
          (x) =>
            x &&
            typeof x.href === "string" &&
            (/^\/(notes|commands)\//.test(x.href) || (x.type === "question" && /^\/lab\?question=[a-zA-Z0-9_-]+&mode=(Guided|Independent|Exam|Learning|Practice)$/.test(x.href))),
        )
      : [];
  } catch {
    return [];
  }
}

export function isBookmarked(id: string): boolean {
  return getBookmarks().some((b) => b.id === id);
}

export function toggleBookmark(item: Omit<BookmarkItem, "savedAt">): boolean {
  if (typeof window === "undefined") return false;
  const current = getBookmarks();
  const exists = current.some((b) => b.id === item.id);
  const next = exists
    ? current.filter((b) => b.id !== item.id)
    : [{ ...item, savedAt: new Date().toISOString() }, ...current];
  try {
    window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
  } catch {
    window.dispatchEvent(new Event("snai-full"));
    return exists;
  }
  window.dispatchEvent(new Event("snai-storage-change"));
  return !exists;
}

export function getReadingProgress(): ReadingProgressItem[] { return getLocalReading(); }
export function getLocalReading(): ReadingProgressItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    const list = raw && JSON.parse(raw);
    return Array.isArray(list)
      ? list.filter(
          (x) =>
            x &&
            typeof x.href === "string" &&
            /^\/(notes|commands)\//.test(x.href),
        )
      : [];
  } catch {
    return [];
  }
}

export function recordTopicVisit(
  item: Omit<ReadingProgressItem, "lastVisitedAt" | "completed">,
) {
  if (typeof window === "undefined") return;
  const current = getLocalReading();
  const existing = current.find((p) => p.id === item.id);
  const updated: ReadingProgressItem = {
    ...item,
    completed: existing?.completed ?? false,
    lastVisitedAt: new Date().toISOString(),
  };
  const next = [updated, ...current.filter((p) => p.id !== item.id)];
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
  } catch {
    window.dispatchEvent(new Event("snai-full"));
    return false;
  }
  window.dispatchEvent(new Event("snai-storage-change"));
}

export function toggleTopicCompleted(id: string): boolean {
  if (typeof window === "undefined") return false;
  const current = getReadingProgress();
  const existing = current.find((p) => p.id === id);
  if (!existing) return false;
  const nextCompleted = !existing.completed;
  const next = current.map((p) =>
    p.id === id ? { ...p, completed: nextCompleted } : p,
  );
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
  } catch {
    window.dispatchEvent(new Event("snai-full"));
    return false;
  }
  window.dispatchEvent(new Event("snai-storage-change"));
  return nextCompleted;
}

export type ThemePreference = "dark" | "light" | "system";

export function getStoredTheme(): ThemePreference {
  if (typeof window === "undefined") return "system";
  let stored;
  try {
    stored = window.localStorage.getItem(THEME_KEY);
  } catch {
    return "system";
  }
  if (stored === "light" || stored === "dark" || stored === "system") {
    return stored;
  }
  return "system";
}

export function applyThemePreference(pref: ThemePreference) {
  if (typeof window === "undefined") return;
  const isDark =
    pref === "dark" ||
    (pref === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
}

export function setStoredTheme(theme: ThemePreference) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    window.dispatchEvent(new Event("snai-full"));
  }
  applyThemePreference(theme);
  window.dispatchEvent(new Event("snai-theme-change"));
}
