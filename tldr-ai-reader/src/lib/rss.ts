import { FeedItem } from "./types";

const RSS_URL = "https://tldr.tech/api/rss/ai";

interface RssParseResult {
  items: FeedItem[];
  error?: string;
}

export async function fetchRssFeed(): Promise<RssParseResult> {
  try {
    const res = await fetch(RSS_URL, { next: { revalidate: 3600 } });
    if (!res.ok) {
      return { items: [], error: `RSS fetch failed: ${res.status}` };
    }
    const xml = await res.text();
    return { items: parseRssXml(xml) };
  } catch (err) {
    return {
      items: [],
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

export function parseRssXml(xml: string): FeedItem[] {
  const items: FeedItem[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;

  while ((match = itemRegex.exec(xml)) !== null) {
    const itemXml = match[1];
    const title = extractCdata(itemXml, "title");
    const link = extractTag(itemXml, "link");
    const pubDate = extractTag(itemXml, "pubDate");

    if (title && link) {
      const dateStr = pubDate ? formatDate(pubDate) : "";
      items.push({ title, date: dateStr, url: link });
    }
  }

  return items;
}

function extractCdata(xml: string, tag: string): string {
  const cdataMatch = new RegExp(
    `<${tag}><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>`
  ).exec(xml);
  if (cdataMatch) return cdataMatch[1].trim();

  const plainMatch = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`).exec(xml);
  return plainMatch ? plainMatch[1].trim() : "";
}

function extractTag(xml: string, tag: string): string {
  const match = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`).exec(xml);
  if (match) return match[1].trim();

  const cdataMatch = new RegExp(
    `<${tag}><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>`
  ).exec(xml);
  return cdataMatch ? cdataMatch[1].trim() : "";
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return d.toISOString().split("T")[0];
  } catch {
    return dateStr;
  }
}
