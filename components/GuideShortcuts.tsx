import Link from "next/link";

const shortcuts = [
  { slug: "taiwan-region-directory", title: "全台縣市對照表", description: "從北部查到離島" },
  { slug: "delivery-tea-guide", title: "外送茶流程", description: "看懂報價與交通費" },
  { slug: "fixed-location-guide", title: "定點茶是什麼？", description: "與外送茶比較" },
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
