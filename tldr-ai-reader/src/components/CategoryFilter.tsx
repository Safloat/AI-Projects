"use client";

const CATEGORIES = [
  "Headlines & Launches",
  "Deep Dives & Analysis",
  "Engineering & Research",
  "Miscellaneous",
  "Quick Links",
] as const;

const CATEGORY_PILL_COLORS: Record<string, { active: string; inactive: string }> = {
  "Headlines & Launches": {
    active: "bg-red-600 text-white dark:bg-red-500",
    inactive: "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300 border border-red-200 dark:border-red-800",
  },
  "Deep Dives & Analysis": {
    active: "bg-blue-600 text-white dark:bg-blue-500",
    inactive: "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300 border border-blue-200 dark:border-blue-800",
  },
  "Engineering & Research": {
    active: "bg-green-600 text-white dark:bg-green-500",
    inactive: "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-300 border border-green-200 dark:border-green-800",
  },
  Miscellaneous: {
    active: "bg-yellow-600 text-white dark:bg-yellow-500",
    inactive: "bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800",
  },
  "Quick Links": {
    active: "bg-purple-600 text-white dark:bg-purple-500",
    inactive: "bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-300 border border-purple-200 dark:border-purple-800",
  },
};

interface CategoryFilterProps {
  selected: Set<string>;
  onChange: (selected: Set<string>) => void;
}

export default function CategoryFilter({ selected, onChange }: CategoryFilterProps) {
  const allSelected = selected.size === 0;

  const toggleCategory = (category: string) => {
    const next = new Set(selected);
    if (next.has(category)) {
      next.delete(category);
    } else {
      next.add(category);
    }
    onChange(next);
  };

  const selectAll = () => {
    onChange(new Set());
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-3">
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
        <button
          onClick={selectAll}
          className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
            allSelected
              ? "bg-zinc-800 text-white dark:bg-zinc-200 dark:text-zinc-900"
              : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700"
          }`}
        >
          All
        </button>
        {CATEGORIES.map((cat) => {
          const isActive = selected.has(cat);
          const colors = CATEGORY_PILL_COLORS[cat];
          return (
            <button
              key={cat}
              onClick={() => toggleCategory(cat)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                isActive ? colors.active : colors.inactive
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>
    </div>
  );
}
