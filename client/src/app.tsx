import { useState } from "react";
import "./App.css";
const COLORS = ["#A8B5A0", "#34445E", "#C9A9A6", "#D4B483", "#8E7F9C"];
const maxlen = 30;
function App() {
  const [isCreating, setIsCreating] = useState(false);
  const [journals, setJournals] = useState([
    { name: "Personal", color: "#A8B5A0" },
    { name: "Ideas", color: "#34445E" }
  ]);
  const [activeJournal, setActiveJournal] = useState<string | null>(null);
  const [newJournalName, setNewJournalName] = useState("");
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);


function createJournal() {
  if (newJournalName.trim() === "") {
    return;
  }

  const newJournal = {
    name: newJournalName,
    color: selectedColor  
  };

  setJournals([...journals, newJournal]);

  setNewJournalName("");
  setSelectedColor(COLORS[0]);  
  setIsCreating(false);
}


  return (
    <div className="app">

      <aside className="sidebar">
        <h2>Lighthouse.</h2>
        <button className="create_journal" onClick={() => setIsCreating(true)}>
          + Create a Journal
          </button>
        <nav>
          <p>Dashboard</p>
      

          {journals.map((journal, index) => (
            <p key={index}>{journal.name}</p>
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
            className={`color-swatch ${selectedColor === color ? "selected" : ""}`}
            style={{ backgroundColor: color }}
            onClick={() => setSelectedColor(color)}
            aria-label={`Select color ${color}`}
          />
        ))}
      </div>
      <button
        className="create-button"
        onClick={createJournal}
      >
        Create Journal
      </button>
    </div>
  </div>
)}

  {activeJournal === null ? (

    <>
      <h1>Lighthouse</h1>
      <p>to remind you the light paves the path...</p>
      <hr />

      <div className="bookshelf">
        {journals.map((journal, index) => (
          <div
            className="book"
            key={index}
            style={{ backgroundColor: journal.color }}
            onClick={() => setActiveJournal(journal.name)}
          >
            <h3>{journal.name}</h3>
          </div>
        ))}
      </div>
    </>

  ) : (


    <>
      <button onClick={() => setActiveJournal(null)}>
        ← Back to Dashboard
      </button>

      <h1>{activeJournal}</h1>

      <textarea
        className="writing-area"
        placeholder="Start writing..."
      />
    </>

  )}

</main>
    </div>
  );
}


export default App;