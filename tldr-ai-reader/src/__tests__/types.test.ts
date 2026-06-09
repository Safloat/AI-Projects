import { Article, DailyIssue, FeedItem } from "@/lib/types";

describe("Type definitions", () => {
  it("Article type has required fields", () => {
    const article: Article = {
      title: "Test Article",
      url: "https://example.com",
      summary: "A test summary",
      category: "Headlines & Launches",
    };
    expect(article.title).toBe("Test Article");
    expect(article.url).toBe("https://example.com");
    expect(article.summary).toBe("A test summary");
    expect(article.category).toBe("Headlines & Launches");
    expect(article.readTime).toBeUndefined();
  });

  it("Article type supports optional readTime", () => {
    const article: Article = {
      title: "Test",
      url: "",
      summary: "",
      category: "General",
      readTime: "5 minute read",
    };
    expect(article.readTime).toBe("5 minute read");
  });

  it("DailyIssue type has required fields", () => {
    const issue: DailyIssue = {
      date: "2026-06-05",
      title: "TLDR AI",
      url: "https://tldr.tech/ai/2026-06-05",
      articles: [],
    };
    expect(issue.date).toBe("2026-06-05");
    expect(issue.articles).toHaveLength(0);
  });

  it("DailyIssue can contain multiple articles", () => {
    const issue: DailyIssue = {
      date: "2026-06-05",
      title: "Test",
      url: "",
      articles: [
        { title: "A1", url: "", summary: "S1", category: "C1" },
        { title: "A2", url: "", summary: "S2", category: "C2" },
      ],
    };
    expect(issue.articles).toHaveLength(2);
  });

  it("FeedItem type has required fields", () => {
    const item: FeedItem = {
      title: "Feed Item",
      date: "2026-06-05",
      url: "https://tldr.tech/ai/2026-06-05",
    };
    expect(item.title).toBe("Feed Item");
    expect(item.date).toBe("2026-06-05");
    expect(item.url).toBe("https://tldr.tech/ai/2026-06-05");
  });
});
