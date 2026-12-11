import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { svSELocale } from "@sanity/locale-sv-se";
import { deskStructure } from "./sanity/sanity.desk.structure";
import { schemas } from "./sanity/schemas";
import {
  CopyNewsLinkAction,
  createProtectHemDeleteAction,
  createPublishWithProtectedContentAction,
} from "./sanity/sanity.documentActions";
import { PROTECTED_CONTENT_TYPE } from "./sanity/schemas/documents/newsShared";

export default defineConfig({
  name: "default",
  title: "Nackamoderaterna",

  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "0vagy5jk",
  // SANITY_STUDIO_DATASET is set by `npm run studio:devdata`; the Studio
  // bundle only sees SANITY_STUDIO_* variables.
  dataset:
    process.env.SANITY_STUDIO_DATASET ??
    process.env.NEXT_PUBLIC_SANITY_DATASET ??
    "production",
  // The hosted Studio and the Sanity dashboard link to /studio/...; without
  // it the Studio reads "studio" as a tool name ("Tool not found: studio").
  basePath: "/studio",

  plugins: [structureTool({ structure: deskStructure }), svSELocale()],
  schema: {
    types: schemas,
  },
  document: {
    actions: (prev, { schemaType }) => {
      // Protected content must keep its "protected." ID, so it can't be
      // duplicated (a copy would get a public ID).
      if (schemaType === PROTECTED_CONTENT_TYPE) {
        return prev.filter((action) => action.action !== "duplicate");
      }
      const actions = prev.map((action) => {
        if (action.action === "delete") return createProtectHemDeleteAction(action);
        if (action.action === "publish" && schemaType === "news") {
          return createPublishWithProtectedContentAction(action);
        }
        return action;
      });
      return schemaType === "news" ? [...actions, CopyNewsLinkAction] : actions;
    },
    // Protected content is only created from its news article.
    newDocumentOptions: (prev) =>
      prev.filter((item) => item.templateId !== PROTECTED_CONTENT_TYPE),
  },
});
