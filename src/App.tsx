import { useCallback, useEffect, useMemo, useState } from "react";
import type { VaultClient, VaultSurface } from "@openparachute/surface-client";
import { VaultError } from "@openparachute/surface-client";
import {
  buildSurface,
  clearHubUrl,
  getHubUrl,
  isOAuthCallback,
} from "./surface";
import { fetchRecipes, type Recipe } from "./recipes";
import { SetupScreen } from "./components/SetupScreen";
import { Filters, type FilterState, emptyFilters, applyFilters } from "./components/Filters";
import { RecipeCard } from "./components/RecipeCard";
import { RecipeDetail } from "./components/RecipeDetail";

type Phase = "booting" | "needs-hub" | "signed-out" | "loading" | "ready" | "error";

export function App() {
  const [surface, setSurface] = useState<VaultSurface | null>(null);
  const [vault, setVault] = useState<VaultClient | null>(null);
  const [phase, setPhase] = useState<Phase>("booting");
  const [error, setError] = useState<string | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [filters, setFilters] = useState<FilterState>(emptyFilters);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Boot: build the surface, complete an OAuth callback if present, then
  // either load recipes (have a token) or show the sign-in screen.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!getHubUrl()) {
        setPhase("needs-hub");
        return;
      }
      const s = buildSurface();
      if (!s) {
        setPhase("needs-hub");
        return;
      }
      if (cancelled) return;
      setSurface(s);
      try {
        if (isOAuthCallback()) {
          await s.handleCallback();
        }
        const client = s.getClient();
        if (cancelled) return;
        if (client) {
          setVault(client);
          await load(client, setRecipes, setPhase, setError);
        } else {
          setPhase("signed-out");
        }
      } catch (e) {
        if (!cancelled) {
          setError(describe(e));
          setPhase("error");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async () => {
    const s = surface ?? buildSurface();
    if (!s) {
      setPhase("needs-hub");
      return;
    }
    try {
      await s.login();
    } catch (e) {
      setError(describe(e));
      setPhase("error");
    }
  }, [surface]);

  const signOut = useCallback(() => {
    surface?.logout();
    setVault(null);
    setRecipes([]);
    setSelectedId(null);
    setPhase("signed-out");
  }, [surface]);

  const reload = useCallback(() => {
    if (vault) {
      setPhase("loading");
      load(vault, setRecipes, setPhase, setError);
    }
  }, [vault]);

  const changeHub = useCallback(() => {
    clearHubUrl();
    setPhase("needs-hub");
  }, []);

  const filtered = useMemo(() => applyFilters(recipes, filters), [recipes, filters]);
  const selected = useMemo(
    () => recipes.find((r) => r.id === selectedId) ?? null,
    [recipes, selectedId],
  );

  if (phase === "needs-hub") {
    return <SetupScreen onSaved={() => window.location.reload()} />;
  }

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={() => setSelectedId(null)}>
          <span className="brand-mark" aria-hidden>🍳</span>
          <span className="brand-name">Recipe Book</span>
        </button>
        <div className="topbar-actions">
          {phase === "ready" && (
            <span className="count">{filtered.length} of {recipes.length}</span>
          )}
          {vault && (
            <>
              <button className="ghost" onClick={reload} title="Refresh from vault">
                Refresh
              </button>
              <button className="ghost" onClick={signOut}>Sign out</button>
            </>
          )}
          <button className="ghost" onClick={changeHub} title="Change Parachute hub">
            Hub
          </button>
        </div>
      </header>

      <main className="main">
        {phase === "booting" && <Centered>Connecting…</Centered>}

        {phase === "signed-out" && (
          <Centered>
            <div className="signin">
              <h1>Your Recipe Book</h1>
              <p>Sign in to your Parachute vault to browse your recipes.</p>
              <button className="primary" onClick={signIn}>Sign in with Parachute</button>
              <button className="link" onClick={changeHub}>Use a different hub</button>
            </div>
          </Centered>
        )}

        {phase === "error" && (
          <Centered>
            <div className="signin">
              <h1>Something went wrong</h1>
              <p className="error-text">{error}</p>
              <button className="primary" onClick={signIn}>Try signing in again</button>
              <button className="link" onClick={changeHub}>Change hub</button>
            </div>
          </Centered>
        )}

        {phase === "loading" && <Centered>Loading recipes…</Centered>}

        {phase === "ready" && (
          selected ? (
            <RecipeDetail
              recipe={selected}
              vault={vault!}
              onBack={() => setSelectedId(null)}
            />
          ) : (
            <>
              <Filters recipes={recipes} value={filters} onChange={setFilters} />
              {filtered.length === 0 ? (
                <Centered>
                  {recipes.length === 0
                    ? "No recipes in this vault yet."
                    : "No recipes match these filters."}
                </Centered>
              ) : (
                <ul className="grid">
                  {filtered.map((r) => (
                    <li key={r.id}>
                      <RecipeCard recipe={r} onOpen={() => setSelectedId(r.id)} />
                    </li>
                  ))}
                </ul>
              )}
            </>
          )
        )}
      </main>
    </div>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return <div className="centered">{children}</div>;
}

async function load(
  vault: VaultClient,
  setRecipes: (r: Recipe[]) => void,
  setPhase: (p: Phase) => void,
  setError: (e: string | null) => void,
) {
  try {
    const recipes = await fetchRecipes(vault);
    setRecipes(recipes);
    setError(null);
    setPhase("ready");
  } catch (e) {
    setError(describe(e));
    setPhase("error");
  }
}

function describe(e: unknown): string {
  if (e instanceof VaultError) return `${e.name}: ${e.message}`;
  if (e instanceof Error) return e.message;
  return String(e);
}
