"use client";

/**
 * Shown when the root layout itself fails, so it can't rely on the site's
 * styles or components.
 */
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="sv">
      <body
        style={{
          fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
          margin: 0,
          padding: "3rem 1.5rem",
          color: "#111",
        }}
      >
        <main style={{ maxWidth: "40rem", margin: "0 auto" }}>
          <h1 style={{ fontSize: "1.75rem", margin: "0 0 0.5rem" }}>Något gick fel</h1>
          <p style={{ color: "#555", lineHeight: 1.6, margin: "0 0 1.25rem" }}>
            Sidan kunde inte laddas just nu. Försök igen om en stund.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              font: "inherit",
              padding: "0.5rem 1rem",
              marginRight: "0.5rem",
              borderRadius: "0.375rem",
              border: "1px solid #111",
              background: "#111",
              color: "#fff",
              cursor: "pointer",
            }}
          >
            Försök igen
          </button>
          {/* A plain link: the app's router may be what failed. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" style={{ color: "#111" }}>
            Till startsidan
          </a>
        </main>
      </body>
    </html>
  );
}
