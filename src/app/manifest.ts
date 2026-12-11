import type { MetadataRoute } from "next";
import { siteName } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteName,
    short_name: siteName,
    description: "Moderaterna i Nacka",
    lang: "sv",
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    // --brand-primary in globals.css
    theme_color: "#223a8f",
    icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }],
  };
}
