import { parseRssXml } from "@/lib/rss";

describe("parseRssXml", () => {
  it("parses standard RSS items with CDATA titles", () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title><![CDATA[TLDR AI RSS Feed]]></title>
    <item>
      <title><![CDATA[AI News Day 1]]></title>
      <link>https://tldr.tech/ai/2026-06-01</link>
      <pubDate>Mon, 01 Jun 2026 00:00:00 GMT</pubDate>
    </item>
    <item>
      <title><![CDATA[AI News Day 2]]></title>
      <link>https://tldr.tech/ai/2026-06-02</link>
      <pubDate>Tue, 02 Jun 2026 00:00:00 GMT</pubDate>
    </item>
  </channel>
</rss>`;

    const items = parseRssXml(xml);
    expect(items).toHaveLength(2);
    expect(items[0]).toEqual({
      title: "AI News Day 1",
      url: "https://tldr.tech/ai/2026-06-01",
      date: "2026-06-01",
    });
    expect(items[1]).toEqual({
      title: "AI News Day 2",
      url: "https://tldr.tech/ai/2026-06-02",
      date: "2026-06-02",
    });
  });

  it("parses items with plain titles (no CDATA)", () => {
    const xml = `<rss><channel>
      <item>
        <title>Plain Title</title>
        <link>https://example.com/1</link>
        <pubDate>Wed, 03 Jun 2026 00:00:00 GMT</pubDate>
      </item>
    </channel></rss>`;

    const items = parseRssXml(xml);
    expect(items).toHaveLength(1);
    expect(items[0].title).toBe("Plain Title");
  });

  it("returns empty array for empty RSS feed", () => {
    const xml = `<rss><channel></channel></rss>`;
    const items = parseRssXml(xml);
    expect(items).toHaveLength(0);
  });

  it("handles items missing pubDate gracefully", () => {
    const xml = `<rss><channel>
      <item>
        <title><![CDATA[No Date Item]]></title>
        <link>https://example.com/nodate</link>
      </item>
    </channel></rss>`;

    const items = parseRssXml(xml);
    expect(items).toHaveLength(1);
    expect(items[0].date).toBe("");
    expect(items[0].title).toBe("No Date Item");
  });

  it("handles items missing link gracefully (skips them)", () => {
    const xml = `<rss><channel>
      <item>
        <title><![CDATA[No Link Item]]></title>
      </item>
    </channel></rss>`;

    const items = parseRssXml(xml);
    expect(items).toHaveLength(0);
  });

  it("handles emoji in titles", () => {
    const xml = `<rss><channel>
      <item>
        <title><![CDATA[OpenAI govt stake 🇺🇸, Google compute deal 🚀]]></title>
        <link>https://tldr.tech/ai/2026-06-08</link>
        <pubDate>Mon, 08 Jun 2026 00:00:00 GMT</pubDate>
      </item>
    </channel></rss>`;

    const items = parseRssXml(xml);
    expect(items).toHaveLength(1);
    expect(items[0].title).toContain("OpenAI govt stake");
  });

  it("formats dates to YYYY-MM-DD", () => {
    const xml = `<rss><channel>
      <item>
        <title>Test</title>
        <link>https://example.com</link>
        <pubDate>Thu, 15 Jan 2026 12:30:00 GMT</pubDate>
      </item>
    </channel></rss>`;

    const items = parseRssXml(xml);
    expect(items[0].date).toBe("2026-01-15");
  });

  it("parses multiple items preserving order", () => {
    const xml = `<rss><channel>
      <item><title>First</title><link>https://a.com</link><pubDate>Mon, 01 Jun 2026 00:00:00 GMT</pubDate></item>
      <item><title>Second</title><link>https://b.com</link><pubDate>Tue, 02 Jun 2026 00:00:00 GMT</pubDate></item>
      <item><title>Third</title><link>https://c.com</link><pubDate>Wed, 03 Jun 2026 00:00:00 GMT</pubDate></item>
    </channel></rss>`;

    const items = parseRssXml(xml);
    expect(items).toHaveLength(3);
    expect(items[0].title).toBe("First");
    expect(items[1].title).toBe("Second");
    expect(items[2].title).toBe("Third");
  });
});
