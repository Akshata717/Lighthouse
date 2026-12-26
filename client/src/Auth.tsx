import { useState, type FormEvent } from "react";
import { supabase } from "./supabase";
import "./Auth.css";

export default function Auth() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    const credentials = { email: email.trim(), password };
    const { data, error } = isSignUp
      ? await supabase.auth.signUp(credentials)
      : await supabase.auth.signInWithPassword(credentials);

    if (error) {
      setMessage(error.message);
    } else if (isSignUp && !data.session) {
      setMessage("Check your email to confirm your account, then sign in.");
    }
    setBusy(false);
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Lighthouse.</h1>
        <p>to remind you the light paves the path...</p>

        <label>
          Email
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            autoComplete={isSignUp ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={isSignUp ? 6 : undefined}
            required
          />
        </label>

        <button type="submit" disabled={busy}>
          {busy ? "One moment..." : isSignUp ? "Create account" : "Sign in"}
        </button>

        {message && <p role="status">{message}</p>}

        <button
          type="button"
          className="auth-switch"
          onClick={() => {
            setIsSignUp(!isSignUp);
            setMessage("");
          }}
        >
          {isSignUp ? "I already have an account" : "Create a new account"}
        </button>
      </form>
    </div>
  );
}
