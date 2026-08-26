import type { ReactNode } from "react";

export function DetailSection({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  if (!children) return null;

  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="max-w-3xl leading-7 text-ink/90">{children}</div>
    </section>
  );
}

export function Paragraphs({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <div className="space-y-4">
      {text.split(/\n{2,}/).map((paragraph) => (
        <p key={paragraph.slice(0, 40)}>{paragraph}</p>
      ))}
    </div>
  );
}

export function BulletList({ items }: { items?: string[] }) {
  if (!items?.length) return null;
  return (
    <ul className="list-disc space-y-1 pl-5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function NumberedList({ items }: { items?: string[] }) {
  if (!items?.length) return null;
  return (
    <ol className="list-decimal space-y-2 pl-5">
      {items.map((item, index) => (
        <li key={`${index}-${item.slice(0, 24)}`}>{item}</li>
      ))}
    </ol>
  );
}
