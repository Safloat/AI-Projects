import { Article } from "@/lib/types";

interface ArticleCardProps {
  article: Article;
}

const CATEGORY_COLORS: Record<string, string> = {
  "Headlines & Launches":
    "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  "Deep Dives & Analysis":
    "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  "Engineering & Research":
    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  Miscellaneous:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  "Quick Links":
    "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  General:
    "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300",
};

export default function ArticleCard({ article }: ArticleCardProps) {
  const colorClass =
    CATEGORY_COLORS[article.category] || CATEGORY_COLORS["General"];

  return (
    <article className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span
              className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${colorClass}`}
            >
              {article.category}
            </span>
            {article.readTime && (
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {article.readTime}
              </span>
            )}
          </div>
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50 leading-snug mb-1">
            {article.title}
          </h3>
          {article.summary && (
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
              {article.summary}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
