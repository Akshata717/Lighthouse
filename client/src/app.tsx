import { useState, useEffect } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { useJournals } from "./useJournals";
import Auth from "./Auth";
import "./App.css";
import Reflect from "./Reflect";
import Prompts from "./Prompts";

const COLORS = ["#86a1db", "#b4dfff", "#f7ffb2", "#ffdca7", "#ffa3bf"];
const maxlen = 30;

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const {
    journals,
    error,
    hasLocal,
    saveEntry,
    createJournal: addJournal,
    importLocal,
    flush,
  } = useJournals(session?.user.id);
  const [importing, setImporting] = useState(false);
  const [activeJournalId, setActiveJournalId] = useState<string | null>(null);
  const [newJournalName, setNewJournalName] = useState("");
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [activeDate, setActiveDate] = useState(
    new Date().toLocaleDateString("en-CA")
  );

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function createJournal() {
    const name = newJournalName.trim();
    if (!name) return;
    if (!(await addJournal(name, selectedColor))) return;

    setNewJournalName("");
    setSelectedColor(COLORS[0]);
    setIsCreating(false);
  }

  const selectedJournal = journals.find(
    (journal) => journal.id === activeJournalId
  );
  const activeEntry = selectedJournal?.entries.find(
    (entry) => entry.date === activeDate
  );
  const today = new Date().toLocaleDateString("en-CA");
  const formattedDate = new Date(activeDate + "T12:00:00").toLocaleDateString(
    "en-US",
    {
      month: "long",
      day: "numeric",
      year: "numeric",
    }
  );

  const sortedEntries = [...(selectedJournal?.entries ?? [])].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  const pageNumber =
    sortedEntries.findIndex((entry) => entry.date === activeDate) + 1;

  if (authLoading) {
    return <p>Loading Lighthouse...</p>;
  }

  if (!session) {
    return <Auth />;
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>Lighthouse.</h2>
        <button className="create_journal" onClick={() => setIsCreating(true)}>
          + Create a Journal
        </button>
        <nav>
          <p onClick={() => setActiveJournalId(null)}>Dashboard</p>

          {journals.map((journal) => (
            <p key={journal.id} onClick={() => setActiveJournalId(journal.id)}>
              {journal.name}
            </p>
          ))}
        </nav>
        <button
          onClick={async () => {
            if (!(await flush())) return;
            setActiveJournalId(null);
            await supabase.auth.signOut();
          }}
        >
          Sign out
        </button>
      </aside>

      <main className="main-content">
        {error && <p role="alert">{error}</p>}
        {hasLocal && (
          <button
            disabled={importing}
            onClick={async () => {
              setImporting(true);
              await importLocal();
              setImporting(false);
            }}
          >
            Import journals saved in this browser
          </button>
        )}

        {isCreating && (
          <div className="modal-overlay">
            <div className="modal">
              <button
                className="modal-close"
                onClick={() => setIsCreating(false)}
              >
                ×
              </button>

              <h2>Create a Journal</h2>
              <p>Give your thoughts a place to live.</p>

              <input
                type="text"
                placeholder="Journal name..."
                value={newJournalName}
                maxLength={maxlen}
                onChange={(e) => setNewJournalName(e.target.value)}
              />
              <div className="color-picker">
                {COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`color-swatch ${
                      selectedColor === color ? "selected" : ""
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setSelectedColor(color)}
                    aria-label={`Select color ${color}`}
                  />
                ))}
              </div>
              <button className="create-button" onClick={createJournal}>
                Create Journal
              </button>
            </div>
          </div>
        )}

        {activeJournalId === null ? (
          <>
            <h1>Lighthouse</h1>
            <p>to remind you the light always comes back...</p>
            <hr />

            <div className="bookshelf">
              {journals.map((journal) => (
                <div
                  className="book"
                  key={journal.id}
                  style={{ backgroundColor: journal.color }}
                  onClick={() => setActiveJournalId(journal.id)}
                >
                  <h3>{journal.name}</h3>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <button onClick={() => setActiveJournalId(null)}>
              ← Back to Dashboard
            </button>

            <h1>{selectedJournal?.name}</h1>
              <Prompts
                onPick={(prompt) => {
                  const current = activeEntry?.content.trimEnd() ?? "";
                  saveEntry(
                    selectedJournal!.id,
                    activeDate,
                    (current ? current + "\n\n" : "") + prompt + "\n"
                  );
                }}
              />            
            <div className="journal-page">
              <div className="journal-page-header">
                <span>LIGHTHOUSE JOURNAL</span>
                <span>{activeDate}</span>
              </div>

              <textarea
                className="writing-area"
                placeholder="Dear diary..."
                value={activeEntry?.content ?? ""}
                onChange={(e) =>
                  saveEntry(selectedJournal!.id, activeDate, e.target.value)
                }
              />

              <div className="journal-page-footer">
                <span>Take your time. This space is yours.</span>
              </div>
            </div>
            <Reflect
                key={`${activeJournalId}-${activeDate}`}
                text={activeEntry?.content ?? ""}
              />
            <div className="page-navigation">
              <button
                onClick={() => {
                  const previousDates = sortedEntries
                    .map((entry) => entry.date)
                    .filter((date) => date < activeDate);

                  if (previousDates.length > 0) {
                    setActiveDate(previousDates[previousDates.length - 1]);
                  }
                }}
              >
                ← Previous Page
              </button>

              <button onClick={() => setActiveDate(today)}>Today</button>

              <button
                onClick={() => {
                  const nextDate = sortedEntries.find(
                    (entry) => entry.date > activeDate
                  )?.date;

                  if (nextDate) {
                    setActiveDate(nextDate);
                  }
                }}
              >
                Next Page →
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
