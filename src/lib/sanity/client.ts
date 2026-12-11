import "server-only";
import { createClient } from "next-sanity";

const isDevelopment = process.env.NODE_ENV === "development";
// The Studio is hosted by Sanity. Set this locally to make visual-editing
// overlays link to it; without it, stega encoding stays off.
const studioUrl = process.env.NEXT_PUBLIC_SANITY_STUDIO_URL;

export const sanityClient = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: "2024-01-01",
  // Disable CDN in development for immediate updates, enable in production for performance
  useCdn: !isDevelopment,
  perspective: "published",
  // A Viewer token, so the site can read a private dataset. Server-only:
  // this module must never end up in a client bundle.
  token: process.env.SANITY_API_READ_TOKEN,
  stega: isDevelopment && studioUrl
    ? {
        enabled: true,
        studioUrl,
      }
    : {
        enabled: false,
      },
});
