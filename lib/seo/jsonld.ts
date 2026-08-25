import { GAME_NAME, getSiteUrl, HOME_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export type Crumb = {
  name: string;
  path: string;
};

export function websiteJsonLd() {
  const url = getSiteUrl();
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
      target: `${url}/search?q={search_term_string}`,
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
      item: new URL(crumb.path, getSiteUrl()).toString(),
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
    mainEntityOfPage: new URL(input.path, getSiteUrl()).toString(),
    dateModified: input.dateModified,
    author: {
      "@type": "Organization",
      name: SITE_NAME,
    },
  };
}
