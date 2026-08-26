import Link from "next/link";
import { LEGAL_NAV } from "@/lib/site";

export function LegalNav({ current }: { current?: string }) {
  return (
    <nav aria-label="Legal" className="text-sm">
      {LEGAL_NAV.map((item, index) => (
        <span key={item.href}>
          {index > 0 ? " · " : null}
          {current === item.href ? (
            <span className="text-muted">{item.label}</span>
          ) : (
            <Link href={item.href} className="text-teal-deep hover:underline">
              {item.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
