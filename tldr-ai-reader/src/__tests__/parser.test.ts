import { extractArticles, parseTldrHtml } from "@/lib/parser";

describe("extractArticles", () => {
  it("extracts articles with read times", () => {
    const text = `
TLDR AI 2026-06-05
Headlines & Launches
New AI Model Released (3 minute read)
A groundbreaking new model was released today that pushes boundaries.
Deep Dives & Analysis
Understanding Transformers (10 minute read)
A deep dive into transformer architecture and attention mechanisms.
`;

    const articles = extractArticles(text);
    expect(articles).toHaveLength(2);
    expect(articles[0].title).toBe("New AI Model Released");
    expect(articles[0].category).toBe("Headlines & Launches");
    expect(articles[0].readTime).toBe("3 minute read");
    expect(articles[0].summary).toContain("groundbreaking");
    expect(articles[1].title).toBe("Understanding Transformers");
    expect(articles[1].category).toBe("Deep Dives & Analysis");
  });

  it("extracts GitHub Repo articles", () => {
    const text = `
Engineering & Research
Awesome Tool (GitHub Repo)
A CLI tool for comparing local models by running prompts.
`;

    const articles = extractArticles(text);
    expect(articles).toHaveLength(1);
    expect(articles[0].title).toBe("Awesome Tool");
    expect(articles[0].readTime).toBe("GitHub Repo");
    expect(articles[0].category).toBe("Engineering & Research");
  });

  it("filters out sponsored content", () => {
    const text = `
Headlines & Launches
Real Article (5 minute read)
This is a real article.
Awesome Sponsor Product (Sponsor)
This should be filtered.
Another Sponsor Content (3 minute read)
This is sponsored content that should not appear.
`;

    const articles = extractArticles(text);
    // Should not include anything with "sponsor" in the title
    const sponsoredArticles = articles.filter((a) =>
      a.title.toLowerCase().includes("sponsor")
    );
    expect(sponsoredArticles).toHaveLength(0);
  });

  it("returns empty array for text with no articles", () => {
    const text = "Just some random text with no article patterns.";
    const articles = extractArticles(text);
    expect(articles).toHaveLength(0);
  });

  it("handles multiple categories correctly", () => {
    const text = `
Headlines & Launches
Article A (2 minute read)
Summary A.
Deep Dives & Analysis
Article B (7 minute read)
Summary B.
Miscellaneous
Article C (4 minute read)
Summary C.
Quick Links
Article D (1 minute read)
Summary D.
`;

    const articles = extractArticles(text);
    expect(articles).toHaveLength(4);
    expect(articles[0].category).toBe("Headlines & Launches");
    expect(articles[1].category).toBe("Deep Dives & Analysis");
    expect(articles[2].category).toBe("Miscellaneous");
    expect(articles[3].category).toBe("Quick Links");
  });

  it("handles articles with multi-line summaries", () => {
    const text = `
Headlines & Launches
Big News (5 minute read)
This is the first line of the summary.
And this is the second line continuing the thought.
More details about the story here.
`;

    const articles = extractArticles(text);
    expect(articles).toHaveLength(1);
    expect(articles[0].summary).toContain("first line");
    expect(articles[0].summary).toContain("second line");
  });

  it("assigns General category when no category header precedes article", () => {
    const text = `
Some Standalone Article (3 minute read)
This article has no category header above it.
`;

    const articles = extractArticles(text);
    expect(articles).toHaveLength(1);
    expect(articles[0].category).toBe("General");
  });
});

describe("parseTldrHtml", () => {
  it("extracts title from HTML", () => {
    const html = `<html><head><title>Test Title</title></head><body>
<p>Headlines &amp; Launches</p>
<p>Cool Article (2 minute read)</p>
<p>A summary of the article.</p>
</body></html>`;

    const issue = parseTldrHtml(html, "2026-06-05", "https://tldr.tech/ai/2026-06-05");
    expect(issue.title).toBe("Test Title");
    expect(issue.date).toBe("2026-06-05");
    expect(issue.url).toBe("https://tldr.tech/ai/2026-06-05");
  });

  it("returns TLDR AI as default title when no title tag", () => {
    const html = `<html><head></head><body><p>Content</p></body></html>`;
    const issue = parseTldrHtml(html, "2026-06-05", "https://tldr.tech/ai/2026-06-05");
    expect(issue.title).toBe("TLDR AI");
  });

  it("strips script and style tags from HTML", () => {
    const html = `<html><head><title>Test</title>
<script>var x = 1;</script>
<style>.foo { color: red; }</style>
</head><body>
<p>Headlines &amp; Launches</p>
<p>Article Title (3 minute read)</p>
<p>Summary text here.</p>
</body></html>`;

    const issue = parseTldrHtml(html, "2026-06-05", "https://tldr.tech/ai/2026-06-05");
    expect(issue.articles.length).toBeGreaterThanOrEqual(1);
    const allText = issue.articles.map((a) => a.title + a.summary).join(" ");
    expect(allText).not.toContain("var x = 1");
    expect(allText).not.toContain(".foo");
  });

  it("decodes HTML entities", () => {
    const html = `<html><head><title>Test &amp; Title</title></head><body>
<p>Headlines &amp; Launches</p>
<p>Tom&#x27;s Article &amp; More (2 minute read)</p>
<p>The &quot;best&quot; summary.</p>
</body></html>`;

    const issue = parseTldrHtml(html, "2026-06-05", "https://tldr.tech/ai/2026-06-05");
    expect(issue.articles.length).toBeGreaterThanOrEqual(1);
    expect(issue.articles[0].title).toContain("Tom's Article & More");
  });
});
