import type { Recipe } from "../recipes";
import { Stars } from "./Stars";

const MEAL_EMOJI: Record<string, string> = {
  breakfast: "🍳",
  lunch: "🥗",
  dinner: "🍽️",
  dessert: "🍰",
  snack: "🥨",
};

export function RecipeCard({
  recipe,
  onOpen,
}: {
  recipe: Recipe;
  onOpen: () => void;
}) {
  return (
    <button className="card" onClick={onOpen}>
      <div className="card-top">
        <span className="card-emoji" aria-hidden>
          {(recipe.meal && MEAL_EMOJI[recipe.meal]) || "🍲"}
        </span>
        {recipe.status === "to-try" && <span className="badge badge-try">To try</span>}
        {recipe.status === "favorite" && <span className="badge badge-fav">Favorite</span>}
      </div>
      <h3 className="card-title">{recipe.title}</h3>
      <div className="card-tags">
        {recipe.cuisine && <span className="tag">{recipe.cuisine}</span>}
        {recipe.meal && <span className="tag">{recipe.meal}</span>}
        {recipe.diet && <span className="tag tag-diet">{recipe.diet}</span>}
      </div>
      <div className="card-meta">
        {recipe.timeMinutes != null && <span>⏱ {recipe.timeMinutes} min</span>}
        {recipe.servings != null && <span>🍴 {recipe.servings}</span>}
      </div>
      <div className="card-foot">
        <Stars rating={recipe.rating} />
      </div>
    </button>
  );
}
