type Card = {
  slug: string;
  title: string;
  is_featured?: boolean;
  featured_order?: number | null;
  excerpt?: string | null;
  category?: string | null;
  category_id?: string | null;
  article_categories?: { slug: string; published: boolean } | null;
};

type ReadingLink = { href: string; label: string };

const topics = [
  /防詐|詐騙|點數|保證金|釣魚|假照片|踩雷/,
  /隱私|個資|截圖|定位|帳號/,
  /車資|費用|價格|茶資|預算|報價|付款/,
  /轉乘|捷運|高鐵|交通|車站|地點|跨區|地區/,
  /時段|時間|改期|取消|遲到|行程/,
  /初次|第一次|新手|流程|入門/,
  /舒壓|泡泡浴|泰國洗|放鬆/,
];

// Only use the public card query, never static links or an article's private body.
export function publicCards<T extends Card>(cards: readonly T[]) {
  const slugs = new Set<string>();
  return cards.filter(({ slug, title, category_id, article_categories }) => {
    // A hidden relation can be returned as null by the anonymous query.
    if (category_id && !article_categories?.published) return false;
    if (!/^[a-z0-9-]{1,180}$/.test(slug) || !title.trim() || article_categories?.published === false || slugs.has(slug)) return false;
    slugs.add(slug);
    return true;
  });
}

export function articleListing<T extends Card>(cards: readonly T[], featured: boolean) {
  const available = publicCards(cards);
  if (!featured) return { heading: "全部文章", displayed: available };
  const selected = available.filter((card) => card.is_featured)
    .sort((a, b) => (a.featured_order ?? 0) - (b.featured_order ?? 0));
  // Match the homepage's first three picks when no public feature is configured.
  if (!selected.length && available.length) return { heading: "首頁選讀", displayed: available.slice(0, 3) };
  return { heading: "熱門文章", displayed: selected };
}

function category(card: Card) {
  return card.article_categories?.slug || card.category;
}

export function articleRecommendations<T extends Card>(cards: readonly T[], article: Card, curated: readonly ReadingLink[]) {
  const candidates = publicCards(cards);
  const available = new Set(candidates.filter((card) => card.slug !== article.slug).map((card) => `/articles/${card.slug}`));
  // Consuming each URL once also prevents a curated link reappearing below it.
  const contextualLinks = curated.filter(({ href }) => available.delete(href));
  const interests = topics.filter((topic) => topic.test(article.title));
  const start = candidates.findIndex((card) => card.slug === article.slug) + 1;
  // In a tie, rotate through neighbouring articles instead of always pointing at the newest.
  const relatedArticles = [...candidates.slice(start), ...candidates.slice(0, start)]
    .filter((card) => available.has(`/articles/${card.slug}`))
    .map((card) => ({
      card,
      score: interests.reduce((sum, topic) => sum + (topic.test(card.title) ? 4 : topic.test(card.excerpt ?? "") ? 1 : 0), 0)
        + (category(article) && category(article) === category(card) ? 2 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ card }) => card);
  return { contextualLinks, relatedArticles };
}

export function cityRecommendations<T extends Card>(cards: readonly T[], city: string) {
  const candidates = publicCards(cards);
  if (!candidates.length) return [];
  const name = city.replaceAll("臺", "台");
  const start = Array.from(name).reduce((sum, char) => sum + char.charCodeAt(0), 0) % candidates.length;
  const ordered = [...candidates.slice(start), ...candidates.slice(0, start)];
  const local = ordered.filter((card) => name && `${card.title} ${card.excerpt ?? ""}`.replaceAll("臺", "台").includes(name));
  const picks = new Set(local.slice(0, 2));
  // Cover different questions even when the catalogue contains many very similar titles.
  for (const topic of topics.slice(0, 5)) {
    if (Array.from(picks).some((card) => topic.test(card.title))) continue;
    const match = ordered.find((card) => topic.test(card.title));
    if (match) picks.add(match);
  }
  return Array.from(new Set([...picks, ...ordered])).slice(0, 4);
}
