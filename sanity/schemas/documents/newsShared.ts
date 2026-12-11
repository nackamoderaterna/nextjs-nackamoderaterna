import { defineArrayMember, defineField } from "sanity";

/** Block types allowed in a news body, public or protected. */
export const newsBodyTypes = [
  defineArrayMember({ type: "block" }),
  defineArrayMember({ type: "image" }),
  defineArrayMember({ type: "richTextQuote" }),
  defineArrayMember({ type: "richTextHighlightedLink" }),
];

/** One attached document (PDF, Word, etc.) of a news article. */
export const newsAttachment = defineArrayMember({
  type: "object",
  fields: [
    defineField({
      name: "title",
      title: "Visningsnamn",
      description: "Namnet som visas i sidomenyn.",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "file",
      title: "Fil",
      type: "file",
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: { title: "title" },
  },
});

export const PROTECTED_CONTENT_TYPE = "protectedNewsContent";

/**
 * The ID of a news article's protected content. Sanity never returns a
 * document whose ID contains a dot without a token, even from a public
 * dataset, so the protected text and password stay out of the public API.
 */
export const protectedContentId = (newsId: string) =>
  `protected.${newsId.replace(/^drafts\./, "")}`;
