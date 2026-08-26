export function ExtLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} className="text-teal-deep hover:underline">
      {children}
    </a>
  );
}
