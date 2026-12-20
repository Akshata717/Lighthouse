import { useState } from "react";
import { useEffect } from "react";
import "./App.css";

const COLORS = ["#A8B5A0", "#34445E", "#C9A9A6", "#D4B483", "#8E7F9C"];
const maxlen = 30;

type Entry = { date: string; content: string };
type Journal = { id: string; name: string; color: string; entries: Entry[] };

function App() {
  const [isCreating, setIsCreating] = useState(false);
  const [journals, setJournals] = useState<Journal[]>(() => {
    const savedJournals = localStorage.getItem("journals");

    if (savedJournals) {
      return JSON.parse(savedJournals);
    }

    return [
      { id: "1", name: "Personal", color: "#A8B5A0", entries: [] },
      { id: "2", name: "Ideas", color: "#34445E", entries: [] },
    ];
  });

  useEffect(() => {
  localStorage.setItem("journals", JSON.stringify(journals));}, [journals]);
  const [activeJournalId, setActiveJournalId] = useState<string | null>(null);
  const [newJournalName, setNewJournalName] = useState("");
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [activeDate, setActiveDate] = useState(
  new Date().toLocaleDateString("en-CA"));
  function createJournal() {
    if (newJournalName.trim() === "") {
      return;
    }

    const newJournal: Journal = {
      id: crypto.randomUUID(),
      name: newJournalName.trim(),
      color: selectedColor,
      entries: [],
    };

    setJournals([...journals, newJournal]);

    setNewJournalName("");
    setSelectedColor(COLORS[0]);
    setIsCreating(false);
  }

  const selectedJournal = journals.find(
    (journal) => journal.id === activeJournalId
  );
  const activeEntry = selectedJournal?.entries.find(
  (entry) => entry.date === activeDate);
  const today = new Date().toLocaleDateString("en-CA");
  const todaysEntry = selectedJournal?.entries.find(
    (entry) => entry.date === activeDate
  );

  function saveEntry(content: string) {
    setJournals((previousJournals) =>
      previousJournals.map((journal) => {
        if (journal.id !== activeJournalId) {
          return journal;
        }

        const existingEntry = journal.entries.find(
          (entry) => entry.date === activeDate
        );

        if (existingEntry) {
          return {
            ...journal,
            entries: journal.entries.map((entry) =>
              entry.date === activeDate ? { ...entry, content } : entry
            ),
          };
        }

        return {
          ...journal,
          entries: [...journal.entries, { date: activeDate, content }],
        };
      })
    );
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
      </aside>

      <main className="main-content">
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
            <p>to remind you the light paves the path...</p>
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
            <div className="journal-page">
              <div className="journal-page-header">
                <span>LIGHTHOUSE JOURNAL</span>
                <span>{activeDate}</span>
              </div>

              <textarea
                className="writing-area"
                placeholder="Dear diary..."
                value={activeEntry?.content ?? ""}
                onChange={(e) => saveEntry(e.target.value)}
              />

              <div className="journal-page-footer">
                <span>Take your time. This space is yours.</span>
              </div>
            </div>
            <div className="page-navigation">
              <button
                onClick={() => {
                  const dates = selectedJournal?.entries
                    .map((entry) => entry.date)
                    .sort();

                  if (!dates) return;

                  const previousDates = dates.filter((date) => date < activeDate);

                  if (previousDates.length > 0) {
                    setActiveDate(previousDates[previousDates.length - 1]);
                  }
                }}
              >
                ← Previous Page
              </button>

              <button
                onClick={() => {
                  setActiveDate(today);
                }}
              >
                Today
              </button>

              <button
                onClick={() => {
                  const dates = selectedJournal?.entries
                    .map((entry) => entry.date)
                    .sort();

                  if (!dates) return;

                  const nextDate = dates.find((date) => date > activeDate);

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