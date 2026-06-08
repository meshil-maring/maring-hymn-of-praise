import { useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { useBookmarks } from "../context/BookmarkContext";
import { supabase } from "../lib/supabase";

/**
 * Syncs bookmarks to Supabase for logged-in users.
 * - On login: merges cloud bookmarks into local storage.
 * - On bookmark change: upserts all bookmarks to Supabase.
 * Renders nothing.
 */
const CloudBookmarkSync = () => {
  const { user } = useAuth();
  const { bookmarks, addBookmark } = useBookmarks();
  const didMerge = useRef(false);

  // On login, pull cloud bookmarks and merge with local
  useEffect(() => {
    if (!user || didMerge.current) return;
    didMerge.current = true;

    supabase
      .from("bookmarks")
      .select("song_id, song_title, added_at")
      .eq("user_id", user.id)
      .then(({ data }) => {
        if (!data) return;
        data.forEach((row) => addBookmark(row.song_id, row.song_title));
      });
  }, [user, addBookmark]);

  // Reset merge flag on logout
  useEffect(() => {
    if (!user) didMerge.current = false;
  }, [user]);

  // On bookmark change, push to Supabase
  useEffect(() => {
    if (!user || bookmarks.length === 0) return;

    const rows = bookmarks.map((b) => ({
      user_id: user.id,
      song_id: b.id,
      song_title: b.title,
      added_at: b.addedAt ?? Date.now(),
    }));

    supabase.from("bookmarks").upsert(rows, { onConflict: "user_id,song_id" });
  }, [user, bookmarks]);

  return null;
};

export default CloudBookmarkSync;
