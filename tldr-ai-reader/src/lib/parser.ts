import { Article, DailyIssue } from "./types";

const TLDR_BASE = "https://tldr.tech/ai";

export async function fetchDailyIssue(date: string): Promise<DailyIssue> {
  const url = `${TLDR_BASE}/${date}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch TLDR AI for ${date}: ${res.status}`);
  }
  const html = await res.text();
  return parseTldrHtml(html, date, url);
}

export function parseTldrHtml(
  html: string,
  date: string,
  url: string
): DailyIssue {
  const text = htmlToText(html);
  const title = extractTitle(html);
  const articles = extractArticles(text);

  return { date, title, url, articles };
}

function htmlToText(html: string): string {
  return html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, "\n")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#039;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractTitle(html: string): string {
  const titleMatch = /<title>([\s\S]*?)<\/title>/i.exec(html);
  if (titleMatch) {
    return titleMatch[1]
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
      .trim();
  }
  return "TLDR AI";
}

const CATEGORIES = [
  "Headlines & Launches",
  "Deep Dives & Analysis",
  "Engineering & Research",
  "Miscellaneous",
  "Quick Links",
];

const SPONSOR_KEYWORDS = ["sponsor", "sponsored", "advertisement"];

export function extractArticles(text: string): Article[] {
  const lines = text.split("\n").filter((l) => l.trim().length > 0);
  const articles: Article[] = [];
  let currentCategory = "General";

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    const matchedCategory = CATEGORIES.find(
      (c) => line.toLowerCase() === c.toLowerCase()
    );
    if (matchedCategory) {
      currentCategory = matchedCategory;
      continue;
    }

    const readTimeMatch = /\((\d+\s*minute\s*read)\)/i.exec(line);
    const githubRepoMatch = /\(GitHub\s*Repo\)/i.exec(line);

    if (readTimeMatch || githubRepoMatch) {
      const titleLine = line;
      const readTime = readTimeMatch
        ? readTimeMatch[1]
        : githubRepoMatch
          ? "GitHub Repo"
          : undefined;

      const titleText = titleLine
        .replace(/\(\d+\s*minute\s*read\)/i, "")
        .replace(/\(GitHub\s*Repo\)/i, "")
        .trim();

      if (
        SPONSOR_KEYWORDS.some((kw) => titleText.toLowerCase().includes(kw))
      ) {
        continue;
      }

      let summary = "";
      for (let j = i + 1; j < Math.min(i + 6, lines.length); j++) {
        const nextLine = lines[j].trim();
        if (nextLine.length === 0) continue;
        if (
          CATEGORIES.some(
            (c) => nextLine.toLowerCase() === c.toLowerCase()
          )
        )
          break;
        if (/\(\d+\s*minute\s*read\)/i.test(nextLine)) break;
        if (/\(GitHub\s*Repo\)/i.test(nextLine)) break;

        summary += (summary ? " " : "") + nextLine;
        if (summary.length > 300) break;
      }

      if (titleText) {
        articles.push({
          title: titleText,
          url: "",
          summary,
          category: currentCategory,
          readTime,
        });
      }
    }
  }

  return articles;
}
