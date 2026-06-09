"use client";

import { useState, useEffect, useReducer, useRef, useMemo } from "react";
import { DailyIssue } from "@/lib/types";
import ArticleCard from "./ArticleCard";
import CategoryFilter from "./CategoryFilter";
import DateNav from "./DateNav";

function getTodayUTC(): string {
  return new Date().toISOString().split("T")[0];
}

type FetchState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; issue: DailyIssue };

type FetchAction =
  | { type: "loading" }
  | { type: "error"; message: string }
  | { type: "success"; issue: DailyIssue };

function fetchReducer(_state: FetchState, action: FetchAction): FetchState {
  switch (action.type) {
    case "loading":
      return { status: "loading" };
    case "error":
      return { status: "error", message: action.message };
    case "success":
      return { status: "success", issue: action.issue };
  }
}

export default function ArticleList() {
  const [date, setDate] = useState(getTodayUTC());
  const [retryCount, setRetryCount] = useState(0);
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set());
  const [state, dispatch] = useReducer(fetchReducer, { status: "loading" });
  const abortRef = useRef<AbortController | null>(null);

  const filteredArticles = useMemo(() => {
    if (state.status !== "success") return [];
    if (selectedCategories.size === 0) return state.issue.articles;
    return state.issue.articles.filter((a) => selectedCategories.has(a.category));
  }, [state, selectedCategories]);

  useEffect(() => {
    const controller = new AbortController();
    abortRef.current = controller;
    let cancelled = false;

    dispatch({ type: "loading" });

    fetch(`/api/articles?date=${date}`, { signal: controller.signal })
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || `HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((data: DailyIssue | undefined) => {
        if (!cancelled && data) {
          dispatch({ type: "success", issue: data });
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        dispatch({
          type: "error",
          message:
            err instanceof Error ? err.message : "Failed to load articles",
        });
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [date, retryCount]);

  const handleRetry = () => {
    setRetryCount((c) => c + 1);
  };

  const handleDateChange = (newDate: string) => {
    setDate(newDate);
  };

  return (
    <div className="flex-1">
      <DateNav currentDate={date} onDateChange={handleDateChange} />
      <CategoryFilter selected={selectedCategories} onChange={setSelectedCategories} />

      <div className="max-w-3xl mx-auto px-4 pb-8">
        {state.status === "loading" && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-8 h-8 border-3 border-zinc-300 dark:border-zinc-600 border-t-blue-500 rounded-full animate-spin" />
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Loading articles...
            </p>
          </div>
        )}

        {state.status === "error" && (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <svg
                className="w-6 h-6 text-red-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {state.message}
            </p>
            <button
              onClick={handleRetry}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {state.status === "success" && (
          <>
            {state.issue.articles.length > 0 ? (
              filteredArticles.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {filteredArticles.map((article, idx) => (
                    <ArticleCard
                      key={`${article.title}-${idx}`}
                      article={article}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    No articles in the selected categories.
                  </p>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500">
                    Try selecting different categories above.
                  </p>
                </div>
              )
            ) : (
              <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  No articles found for this date.
                </p>
                <p className="text-xs text-zinc-400 dark:text-zinc-500">
                  TLDR AI publishes on weekdays only.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
