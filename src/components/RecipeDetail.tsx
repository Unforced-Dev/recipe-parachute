import type { VaultClient } from "@openparachute/surface-client";
import { NoteRenderer } from "@openparachute/surface-render/note";
import { INERT, type WikilinkResolver } from "@openparachute/surface-render/markdown";
import { useVaultFetchBlob } from "@openparachute/surface-render/embed";
import type { Recipe } from "../recipes";
import { Stars } from "./Stars";

// Recipes in this vault don't cross-link, so render [[wikilinks]] as inert
// styled text rather than dangling links. Swap for a resolver that maps a
// target → in-app href if you later link recipes together.
const resolve: WikilinkResolver = () => INERT;

export function RecipeDetail({
  recipe,
  vault,
  onBack,
}: {
  recipe: Recipe;
  vault: VaultClient;
  onBack: () => void;
}) {
  const fetchBlob = useVaultFetchBlob(vault);

  return (
    <article className="detail">
      <button className="back" onClick={onBack}>← All recipes</button>

      <div className="detail-grid">
        <div className="detail-body">
          <h1 className="detail-title">{recipe.title}</h1>
          <NoteRenderer
            note={recipe.note}
            resolve={resolve}
            fetchBlob={fetchBlob}
          />
        </div>

        <aside className="detail-aside">
          <dl className="facts">
            <Fact label="Rating"><Stars rating={recipe.rating} /></Fact>
            <Fact label="Status">{pretty(recipe.status)}</Fact>
            <Fact label="Meal">{pretty(recipe.meal)}</Fact>
            <Fact label="Cuisine">{pretty(recipe.cuisine)}</Fact>
            <Fact label="Diet">{pretty(recipe.diet)}</Fact>
            <Fact label="Time">
              {recipe.timeMinutes != null ? `${recipe.timeMinutes} min` : "—"}
            </Fact>
            <Fact label="Servings">
              {recipe.servings != null ? String(recipe.servings) : "—"}
            </Fact>
            {recipe.meatOption != null && (
              <Fact label="Meat option">{recipe.meatOption ? "Yes" : "No"}</Fact>
            )}
          </dl>
        </aside>
      </div>
    </article>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="fact">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function pretty(v?: string): string {
  if (!v) return "—";
  return v.charAt(0).toUpperCase() + v.slice(1).replace(/-/g, " ");
}
