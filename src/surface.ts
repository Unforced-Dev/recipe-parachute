import { createVaultSurface, type VaultSurface } from "@openparachute/surface-client";

/**
 * Surface wiring for the recipe book.
 *
 * This is a *standalone* surface (served from any static host — `vite dev`,
 * GitHub Pages, Netlify, …), so it bootstraps OAuth via Dynamic Client
 * Registration. The one thing a standalone surface can't auto-detect is which
 * Parachute hub to talk to, so the operator supplies it — at build time
 * (`VITE_HUB_URL`) or at runtime via the in-app setup screen (persisted to
 * localStorage). See @openparachute/surface-client's README, "Two deployment
 * shapes".
 */

const HUB_STORAGE_KEY = "recipe-book:hub-url";

export const DEFAULT_VAULT_NAME = import.meta.env.VITE_VAULT_NAME ?? "ag";

/** The recipe tag this surface is built around. */
export const RECIPE_TAG = "recipe";

/** Resolve the hub origin: build-time env wins, then operator-saved value. */
export function getHubUrl(): string | null {
  const fromEnv = import.meta.env.VITE_HUB_URL?.trim();
  if (fromEnv) return normalizeOrigin(fromEnv);
  const fromStore = localStorage.getItem(HUB_STORAGE_KEY)?.trim();
  return fromStore ? normalizeOrigin(fromStore) : null;
}

export function saveHubUrl(url: string): void {
  localStorage.setItem(HUB_STORAGE_KEY, normalizeOrigin(url));
}

export function clearHubUrl(): void {
  localStorage.removeItem(HUB_STORAGE_KEY);
}

function normalizeOrigin(raw: string): string {
  let v = raw.trim();
  if (!/^https?:\/\//i.test(v)) v = `https://${v}`;
  // Strip any trailing slash so we can compose `${hub}/vault/...` cleanly.
  return v.replace(/\/+$/, "");
}

/** Build the surface for a known hub. Returns null if the hub isn't configured. */
export function buildSurface(): VaultSurface | null {
  const hubUrl = getHubUrl();
  if (!hubUrl) return null;
  return createVaultSurface({
    clientName: "Recipe Book",
    hubUrl,
    vaultName: DEFAULT_VAULT_NAME,
    scope: "vault:read vault:write",
    // Bounce back to the app root after consent; `handleCallback()` reads the
    // `code`/`state` off the query string and then strips them.
    redirectUri: redirectUri(),
    bootstrap: "dcr",
  });
}

/** The callback URL we register with the hub — the app's own base URL. */
export function redirectUri(): string {
  const base = import.meta.env.BASE_URL || "/";
  return `${window.location.origin}${base}`.replace(/\/+$/, "/");
}

/** True when the current page load is an OAuth callback (carries code+state). */
export function isOAuthCallback(): boolean {
  const p = new URLSearchParams(window.location.search);
  return p.has("code") && p.has("state");
}
