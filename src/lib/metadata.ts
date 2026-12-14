import type { Metadata } from "next";

export const SITE_URL = "https://alexmaridesign.ru";
const OG_IMAGE = `${SITE_URL}/assets/og-mari-v1.jpg`;

type PageMeta = { title: string; description: string; path: string };

// Title, description, canonical and Open Graph for a page; the main page adds its own extras.
export function pageMetadata({ title, description, path }: PageMeta): Metadata {
  const url = `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "ru_RU",
      siteName: "Мари",
      title,
      url,
      images: [{ url: OG_IMAGE }],
    },
    twitter: { card: "summary_large_image" },
  };
}
