import Link from "next/link";

const shortcuts = [
  { slug: "taiwan-region-directory", title: "全台地區總覽", description: "依專區查找城市" },
  { slug: "delivery-tea-guide", title: "外送茶指南", description: "核對費用與交通費" },
  { slug: "fixed-location-guide", title: "定點茶指南", description: "比較地點與安排方式" },
];

export default function GuideShortcuts() {
  return (
    <nav className="guide-shortcuts" aria-label="地區與服務指南">
      {shortcuts.map(({ slug, title, description }) => (
        <Link key={slug} href={`/guides/${slug}`}>
          <strong>{title}</strong>
          <span>{description}</span>
          <span aria-hidden="true">→</span>
        </Link>
      ))}
    </nav>
  );
}
