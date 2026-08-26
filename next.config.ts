import type { NextConfig } from "next";
import { SITE_ORIGIN } from "./lib/site";

const nextConfig: NextConfig = {
  trailingSlash: false,
  async redirects() {
    return [
      {
        source: "/guides/how-to-unlock-forest-island",
        destination: "/guides/how-to-get-the-boat-key",
        permanent: true,
      },
      {
        source: "/",
        has: [{ type: "host", value: "www.howtofishgamehelper.org" }],
        destination: SITE_ORIGIN,
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.howtofishgamehelper.org" }],
        destination: `${SITE_ORIGIN}/:path*`,
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
