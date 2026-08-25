import Link from "next/link";
import type { RelatedLink } from "@/lib/data/related";

export function RelatedGroup({
  title,
  links,
}: {
  title: string;
  links: RelatedLink[];
}) {
  if (!links.length) return null;

  return (
    <section>
      <h2 className="font-semibold">{title}</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="inline-flex rounded-full border border-line bg-paper px-3 py-1 text-sm hover:border-teal hover:text-teal-deep"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
