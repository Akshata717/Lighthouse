import { useState } from "react";
import { supabase } from "./supabase";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export default function Reflect({ text }: { text: string }) {
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);

  async function reflect() {
    setBusy(true);
    setResult("");
    try {
      const { data } = await supabase.auth.getSession();
      const response = await fetch(`${API_URL}/reflect`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session?.access_token}`,
        },
        body: JSON.stringify({ text }),
      });
      const body = await response.json();
      setResult(
        response.ok
          ? body.reflection
          : typeof body.detail === "string"
            ? body.detail
            : "Something went wrong. Try again."
      );
    } catch {
      setResult("Couldn't reach the reflection server. Try again later.");
    }
    setBusy(false);
  }

  return (
    <div>
      <button onClick={reflect} disabled={busy || !text.trim()}>
        {busy ? "Reflecting..." : "Reflect"}
      </button>
      <p>
        <small>AI reflection inspired by CBT. It isn't therapy.</small>
      </p>
      {result && <p style={{ whiteSpace: "pre-wrap" }}>{result}</p>}
    </div>
  );
}
