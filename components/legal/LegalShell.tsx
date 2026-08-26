import type { ReactNode } from "react";
import { LegalNav } from "@/components/legal/LegalNav";
import { PageHeader } from "@/components/ui/PageHeader";
import type { Crumb } from "@/lib/seo/jsonld";
import { LEGAL_EFFECTIVE_DATE } from "@/lib/site";

export function LegalShell({
  crumbs,
  title,
  description,
  current,
  children,
}: {
  crumbs: Crumb[];
  title: string;
  description?: string;
  current: string;
  children: ReactNode;
}) {
  return (
    <article className="max-w-3xl space-y-8">
      <PageHeader crumbs={crumbs} title={title} description={description} />
      <p className="text-sm text-muted">Last updated {LEGAL_EFFECTIVE_DATE}.</p>
      {children}
      <LegalNav current={current} />
    </article>
  );
}
