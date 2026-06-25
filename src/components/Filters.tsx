import { facet, type Recipe } from "../recipes";

export interface FilterState {
  search: string;
  meal: string;
  cuisine: string;
  diet: string;
  maxTime: number | null;
  vegetarianOnly: boolean;
}

export const emptyFilters: FilterState = {
  search: "",
  meal: "",
  cuisine: "",
  diet: "",
  maxTime: null,
  vegetarianOnly: false,
};

const TIME_BUCKETS = [15, 30, 45, 60];

export function applyFilters(recipes: Recipe[], f: FilterState): Recipe[] {
  const q = f.search.trim().toLowerCase();
  return recipes.filter((r) => {
    if (f.meal && r.meal !== f.meal) return false;
    if (f.cuisine && r.cuisine !== f.cuisine) return false;
    if (f.diet && r.diet !== f.diet) return false;
    if (f.maxTime != null && (r.timeMinutes == null || r.timeMinutes > f.maxTime))
      return false;
    if (f.vegetarianOnly && r.diet !== "vegetarian" && r.diet !== "vegan")
      return false;
    if (q) {
      const hay = `${r.title}\n${r.cuisine ?? ""}\n${r.meal ?? ""}\n${
        r.note.content ?? ""
      }`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function Filters({
  recipes,
  value,
  onChange,
}: {
  recipes: Recipe[];
  value: FilterState;
  onChange: (f: FilterState) => void;
}) {
  const meals = facet(recipes, "meal");
  const cuisines = facet(recipes, "cuisine");
  const diets = facet(recipes, "diet");
  const set = (patch: Partial<FilterState>) => onChange({ ...value, ...patch });
  const isDefault =
    value.search === "" &&
    !value.meal &&
    !value.cuisine &&
    !value.diet &&
    value.maxTime == null &&
    !value.vegetarianOnly;

  return (
    <div className="filters">
      <input
        className="search"
        type="search"
        placeholder="Search recipes, ingredients…"
        value={value.search}
        onChange={(e) => set({ search: e.target.value })}
      />
      <div className="filter-row">
        <Select
          label="Meal"
          value={value.meal}
          options={meals}
          onChange={(v) => set({ meal: v })}
        />
        <Select
          label="Cuisine"
          value={value.cuisine}
          options={cuisines}
          onChange={(v) => set({ cuisine: v })}
        />
        <Select
          label="Diet"
          value={value.diet}
          options={diets}
          onChange={(v) => set({ diet: v })}
        />
        <label className="select">
          <span>Max time</span>
          <select
            value={value.maxTime ?? ""}
            onChange={(e) =>
              set({ maxTime: e.target.value ? Number(e.target.value) : null })
            }
          >
            <option value="">Any</option>
            {TIME_BUCKETS.map((t) => (
              <option key={t} value={t}>
                ≤ {t} min
              </option>
            ))}
          </select>
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={value.vegetarianOnly}
            onChange={(e) => set({ vegetarianOnly: e.target.checked })}
          />
          <span>Veggie only</span>
        </label>
        {!isDefault && (
          <button className="link" onClick={() => onChange(emptyFilters)}>
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  if (options.length === 0) return null;
  return (
    <label className="select">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">All</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}
