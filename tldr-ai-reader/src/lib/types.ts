export interface Article {
  title: string;
  url: string;
  summary: string;
  category: string;
  readTime?: string;
}

export interface DailyIssue {
  date: string;
  title: string;
  url: string;
  articles: Article[];
}

export interface FeedItem {
  title: string;
  date: string;
  url: string;
}
