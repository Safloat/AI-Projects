import Header from "@/components/Header";
import ArticleList from "@/components/ArticleList";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 bg-zinc-50 dark:bg-zinc-950 font-sans">
      <Header />
      <ArticleList />
    </div>
  );
}
