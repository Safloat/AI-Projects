import { fetchRssFeed } from "@/lib/rss";

export async function GET() {
  const result = await fetchRssFeed();

  if (result.error) {
    return Response.json(
      { error: result.error, items: [] },
      { status: 502 }
    );
  }

  return Response.json({ items: result.items });
}
