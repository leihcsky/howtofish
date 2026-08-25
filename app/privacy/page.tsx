import { PageHeader } from "@/components/ui/PageHeader";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Privacy",
  description: "Privacy notes for the How to Fish game site. The fish tracker stays in your browser.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Privacy", path: "/privacy" },
        ]}
        title="Privacy"
      />
      <p>
        This MVP does not require an account. The Fish Tracker stores collected fish IDs in
        your browser with localStorage key <code>how-to-fish-tracker</code>.
      </p>
      <p>
        Search queries may appear in the page URL on this device. They are not sent to a
        custom backend because there is no database server in this version of the site.
      </p>
    </div>
  );
}
