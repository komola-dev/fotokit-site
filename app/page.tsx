import { HomePage } from "@/components/HomePage";
import { ARTICLES, toCard } from "@/lib/articles";

export default function Page() {
  return <HomePage section="image" articles={ARTICLES.slice(0, 4).map(toCard)} />;
}
