import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";

export default function NotFound() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Page not found"
        description="That URL is not on this How to Fish game site yet."
      />
      <Link href="/" className="inline-flex text-teal-deep hover:underline">
        Back to the homepage
      </Link>
    </div>
  );
}
