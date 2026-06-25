import { useState } from "react";
import { saveHubUrl } from "../surface";

/**
 * One-time setup: a standalone surface can't auto-detect which Parachute hub
 * to talk to, so the operator pastes it once. Persisted to localStorage; can
 * be changed later from the "Hub" button.
 */
export function SetupScreen({ onSaved }: { onSaved: () => void }) {
  const [url, setUrl] = useState("");
  const valid = url.trim().length > 3;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    saveHubUrl(url);
    onSaved();
  };

  return (
    <div className="centered">
      <form className="signin" onSubmit={submit}>
        <span className="brand-mark big" aria-hidden>🍳</span>
        <h1>Recipe Book</h1>
        <p>
          Connect to your Parachute hub to open your recipe vault. Enter your
          hub address (for example <code>hub.parachute.computer</code>).
        </p>
        <input
          className="hub-input"
          type="text"
          autoFocus
          placeholder="hub.parachute.computer"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <button className="primary" type="submit" disabled={!valid}>
          Continue
        </button>
      </form>
    </div>
  );
}
