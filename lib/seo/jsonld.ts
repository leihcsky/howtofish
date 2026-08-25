import { GAME_NAME, canonicalUrl, HOME_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export type Crumb = {
  name: string;
  path: string;
};

export function websiteJsonLd() {
  const url = canonicalUrl("/");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    description: HOME_DESCRIPTION,
    url,
    about: {
      "@type": "VideoGame",
      name: GAME_NAME,
      alternateName: "How to Fish game",
      applicationCategory: "Game",
    },
    potentialAction: {
      "@type": "SearchAction",
      target: `${canonicalUrl("/search")}?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: canonicalUrl(crumb.path),
    })),
  };
}

export function faqPageJsonLd(faqs: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function collectionPageJsonLd(input: {
  name: string;
  description: string;
  path: string;
  items: Array<{ name: string; path: string }>;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: input.name,
    description: input.description,
    url: canonicalUrl(input.path),
    isPartOf: {
      "@type": "WebSite",
      name: SITE_NAME,
      url: canonicalUrl("/"),
    },
    about: {
      "@type": "VideoGame",
      name: GAME_NAME,
      alternateName: "How to Fish game",
    },
    mainEntity: {
      "@type": "ItemList",
      name: input.name,
      numberOfItems: input.items.length,
      itemListElement: input.items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: canonicalUrl(item.path),
      })),
    },
  };
}

export function articleJsonLd(input: {
  title: string;
  description?: string;
  path: string;
  dateModified?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.title,
    description: input.description ?? SITE_TAGLINE,
    mainEntityOfPage: canonicalUrl(input.path),
    dateModified: input.dateModified,
    author: {
      "@type": "Organization",
      name: SITE_NAME,
    },
  };
}
