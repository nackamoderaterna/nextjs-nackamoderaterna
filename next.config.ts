import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The home page is the page document with slug "hem".
      {
        source: "/hem",
        destination: "/",
        permanent: true,
      },
      {
        source: "/val-2026-mobile",
        destination: "/",
        permanent: true,
      },
      {
        source: "/val-2026",
        destination: "/",
        permanent: true,
      },
    ];
  },
  images: {
    // Sanity's CDN resizes images; see src/lib/sanity/imageLoader.ts
    loader: "custom",
    loaderFile: "./src/lib/sanity/imageLoader.ts",
  },
};

export default nextConfig;
