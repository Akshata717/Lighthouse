import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "./supabase";

export type Entry = { date: string; content: string };
export type Journal = { id: string; name: string; color: string; entries: Entry[] };

type Row = { journal_id: string; entry_date: string; content: string };

async function fetchJournals(): Promise<Journal[]> {
  const { data, error } = await supabase
    .from("journals")
    .select("id, name, color, entries(entry_date, content)")
    .order("created_at");
  if (error) throw error;

  return data.map((j) => ({
    id: j.id,
    name: j.name,
    color: j.color,
    entries: j.entries.map((e) => ({ date: e.entry_date, content: e.content })),
  }));
}

function readLocal(): Journal[] {
  try {
    return JSON.parse(localStorage.getItem("journals") ?? "[]");
  } catch {
    return [];
  }
}

export function useJournals(userId: string | undefined) {
  const [data, setData] = useState<{ owner?: string; journals: Journal[] }>({
    journals: [],
  });
  const [error, setError] = useState("");
  const [hasLocal, setHasLocal] = useState(() => readLocal().length > 0);

  const dirty = useRef(new Map<string, Row>());
  const timer = useRef<number | undefined>(undefined);
  const queue = useRef<Promise<boolean>>(Promise.resolve(true));
  const saving = useRef(0);

  useEffect(() => {
    dirty.current.clear();
    setError("");
    if (!userId) {
      setData({ journals: [] });
      return;
    }

    let cancelled = false;
    fetchJournals()
      .then((journals) => {
        if (!cancelled) setData({ owner: userId, journals });
      })
      .catch((e) => {
        if (!cancelled) setError("Couldn't load journals: " + e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Writes unsaved text, one request at a time so older text never lands last.
  const flush = useCallback(() => {
    window.clearTimeout(timer.current);
    queue.current = queue.current.then(async () => {
      const rows = [...dirty.current.values()];
      if (rows.length === 0) return true;
      dirty.current.clear();
      saving.current++;
      const { error } = await supabase.from("entries").upsert(rows);
      saving.current--;

      if (error) {
        for (const row of rows) {
          const key = row.journal_id + row.entry_date;
          if (!dirty.current.has(key)) dirty.current.set(key, row);
        }
        setError("Not saved yet: " + error.message);
        return false;
      }
      setError("");
      return true;
    });
    return queue.current;
  }, []);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty.current.size > 0 || saving.current > 0) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  function saveEntry(journalId: string, date: string, content: string) {
    setData((previous) => ({
      ...previous,
      journals: previous.journals.map((j) =>
        j.id !== journalId
          ? j
          : {
              ...j,
              entries: [
                ...j.entries.filter((e) => e.date !== date),
                { date, content },
              ],
            }
      ),
    }));

    dirty.current.set(journalId + date, {
      journal_id: journalId,
      entry_date: date,
      content,
    });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(flush, 600);
  }

  async function createJournal(name: string, color: string) {
    const { data: row, error } = await supabase
      .from("journals")
      .insert({ name, color })
      .select("id, name, color")
      .single();

    if (error) {
      setError("Couldn't create journal: " + error.message);
      return false;
    }
    setData((previous) => ({
      ...previous,
      journals: [...previous.journals, { ...row, entries: [] }],
    }));
    return true;
  }

  // Copies the old browser-only journals into the signed-in account.
  async function importLocal() {
    const remaining = readLocal();

    while (remaining.length > 0) {
      const { name, color, entries } = remaining[0];
      const { data: row, error } = await supabase
        .from("journals")
        .insert({ name, color })
        .select("id")
        .single();
      if (error) return setError("Import failed: " + error.message);

      if (entries.length > 0) {
        const { error: entryError } = await supabase.from("entries").insert(
          entries.map((e) => ({
            journal_id: row.id,
            entry_date: e.date,
            content: e.content,
          }))
        );
        if (entryError) {
          await supabase.from("journals").delete().eq("id", row.id);
          return setError("Import failed: " + entryError.message);
        }
      }

      remaining.shift();
      localStorage.setItem("journals", JSON.stringify(remaining));
    }

    setHasLocal(false);
    try {
      setData({ owner: userId, journals: await fetchJournals() });
    } catch {
      setError("Imported. Refresh the page to see your journals.");
    }
  }

  return {
    // Never show one account's journals to another.
    journals: data.owner === userId ? data.journals : [],
    error,
    hasLocal: hasLocal && data.owner === userId,
    saveEntry,
    createJournal,
    importLocal,
    flush,
  };
}
