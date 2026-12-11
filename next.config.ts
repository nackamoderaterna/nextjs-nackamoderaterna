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
    formats: ["image/avif", "image/webp"],

    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
