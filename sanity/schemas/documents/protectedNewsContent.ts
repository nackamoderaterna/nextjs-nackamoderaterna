import { defineField, defineType } from "sanity";
import { newsAttachment, newsBodyTypes, PROTECTED_CONTENT_TYPE } from "./newsShared";

/**
 * The password-protected part of a news article. Its ID is always
 * `protected.<news ID>` (see protectedContentId), which keeps it out of the
 * public API. Editors open it from the article's "Åtkomst" tab; it is not
 * listed in the Studio and can't be created or duplicated on its own.
 */
export const protectedNewsContent = defineType({
  name: PROTECTED_CONTENT_TYPE,
  title: "Skyddat innehåll",
  type: "document",
  fields: [
    defineField({
      name: "password",
      title: "Lösenord",
      description:
        "Dela lösenordet med dem som ska ha tillgång. Om du ändrar det måste alla ange det nya lösenordet.",
      type: "string",
      validation: (Rule) =>
        Rule.required().min(6).error("Ange ett lösenord på minst 6 tecken"),
    }),
    defineField({
      name: "body",
      title: "Skyddad text",
      description:
        "Visas efter den öppna texten när besökaren har angett lösenordet.",
      type: "array",
      of: newsBodyTypes,
    }),
    defineField({
      name: "documents",
      title: "Skyddade dokument",
      description:
        "Kan bara laddas ner via webbplatsen efter att lösenordet har angetts.",
      type: "array",
      of: [newsAttachment],
    }),
  ],
  validation: (Rule) =>
    Rule.custom((doc) =>
      (doc?.body as unknown[] | undefined)?.length ||
      (doc?.documents as unknown[] | undefined)?.length
        ? true
        : "Lägg till skyddad text eller minst ett dokument",
    ),
  preview: {
    prepare: () => ({ title: "Skyddat innehåll" }),
  },
});
