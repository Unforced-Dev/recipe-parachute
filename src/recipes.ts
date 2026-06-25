import type { Note, VaultClient } from "@openparachute/surface-client";
import { RECIPE_TAG } from "./surface";

/** A recipe is just a vault Note tagged #recipe, with typed metadata. */
export interface Recipe {
  note: Note;
  id: string;
  title: string;
  status?: string;
  meal?: string;
  cuisine?: string;
  diet?: string;
  timeMinutes?: number;
  servings?: number;
  rating: number;
  meatOption?: boolean;
}

function str(v: unknown): string | undefined {
  return typeof v === "string" && v.length > 0 ? v : undefined;
}
function num(v: unknown): number | undefined {
  return typeof v === "number" ? v : undefined;
}

/** Title = note path (the human name), falling back to the first H1. */
export function titleOf(note: Note): string {
  if (note.path) return note.path.split("/").pop()!;
  const h1 = note.content?.match(/^#\s+(.+)$/m);
  if (h1) return h1[1].trim();
  return note.id;
}

export function toRecipe(note: Note): Recipe {
  const m = note.metadata ?? {};
  return {
    note,
    id: note.id,
    title: titleOf(note),
    status: str(m.status),
    meal: str(m.meal),
    cuisine: str(m.cuisine),
    diet: str(m.diet),
    timeMinutes: num(m.time_minutes),
    servings: num(m.servings),
    rating: num(m.rating) ?? 0,
    meatOption: typeof m.meat_option === "boolean" ? m.meat_option : undefined,
  };
}

/** Fetch every recipe (with content, so we can search ingredients client-side). */
export async function fetchRecipes(vault: VaultClient): Promise<Recipe[]> {
  const notes = await vault.queryNotes({
    tag: RECIPE_TAG,
    sort: "asc",
    limit: 500,
    // Raw pass-through params (unknown string keys forward verbatim) so the
    // list carries metadata + content for cards and client-side search.
    include_metadata: "true",
    include_content: "true",
  } as never);
  return notes.map(toRecipe);
}

/** Distinct, sorted facet values for a recipe field. */
export function facet(recipes: Recipe[], key: keyof Recipe): string[] {
  const set = new Set<string>();
  for (const r of recipes) {
    const v = r[key];
    if (typeof v === "string" && v) set.add(v);
  }
  return [...set].sort((a, b) => a.localeCompare(b));
}
