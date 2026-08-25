import type { Metadata } from "next";
import {
  canonicalUrl,
  getSiteUrl,
  HOME_DESCRIPTION,
  HOME_TITLE,
  SITE_NAME,
} from "@/lib/site";

type PageMetaInput = {
  title: string;
  description: string;
  path: string;
  index?: boolean;
  absoluteTitle?: boolean;
};

export function pageMetadata({
  title,
  description,
  path,
  index = true,
  absoluteTitle = false,
}: PageMetaInput): Metadata {
  const url = canonicalUrl(path);
  const isAbsolute = absoluteTitle || title === SITE_NAME;
  const fullTitle = isAbsolute ? title : `${title} | ${SITE_NAME}`;

  return {
    title: isAbsolute ? { absolute: title } : title,
    description,
    metadataBase: new URL(getSiteUrl()),
    alternates: {
      canonical: url,
    },
    robots: index ? undefined : { index: false, follow: true },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: SITE_NAME,
      type: "website",
    },
    twitter: {
      card: "summary",
      title: fullTitle,
      description,
    },
  };
}

export function rootMetadata(): Metadata {
  const url = canonicalUrl("/");
  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: HOME_TITLE,
      template: `%s | ${SITE_NAME}`,
    },
    description: HOME_DESCRIPTION,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      url,
      siteName: SITE_NAME,
      type: "website",
    },
  };
}
