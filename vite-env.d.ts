/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Parachute hub origin, e.g. https://hub.parachute.computer. Optional —
   *  the app shows a setup screen when it isn't set. */
  readonly VITE_HUB_URL?: string;
  /** Vault name to open. Defaults to "ag". */
  readonly VITE_VAULT_NAME?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
