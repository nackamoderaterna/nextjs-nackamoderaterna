/**
 * Renders structured data as a JSON-LD script. `<` is escaped so text from
 * the CMS can't close the script tag; the parsed JSON is unchanged.
 */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\u003c"),
      }}
    />
  );
}
