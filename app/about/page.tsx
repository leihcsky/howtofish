import { PageHeader } from "@/components/ui/PageHeader";
import { pageMetadata } from "@/lib/seo/metadata";
import { SITE_NAME } from "@/lib/site";

export const metadata = pageMetadata({
  title: "About",
  description: "Fan-made help for the How to Fish game on Steam — fish, bait, bosses, and islands.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ]}
        title="About"
        description={`${SITE_NAME} is fan-made help for the How to Fish game on Steam.`}
      />
      <p>
        How to Fish is a co-op fishing game from Dazed Games. This site is for that game only — not
        real-world fishing tips, and not Palworld. It is not official and is not affiliated with
        the developer.
      </p>
      <p>
        Use it when you are stuck: where a fish lives, which bait to use, how to beat a boss, or
        what you need before the next island. Search at the top, or start from the lists and
        guides on the home page.
      </p>
      <p>
        Catch chances, prices, and stats come from the game itself. We do not invent numbers the
        game does not have.
      </p>
    </div>
  );
}
