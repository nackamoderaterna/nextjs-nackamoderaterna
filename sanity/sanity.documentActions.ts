import {
  useDocumentOperation,
  useEditState,
  type DocumentActionComponent,
  type DocumentActionProps,
} from "sanity";
import { useToast } from "@sanity/ui";
import { Link as LinkIcon } from "lucide-react";
import {
  PROTECTED_CONTENT_TYPE,
  protectedContentId,
} from "./schemas/documents/newsShared";

/**
 * Protects the hem (home) page from being deleted.
 * Returns null to hide the delete action when the document is the hem page.
 */
export function createProtectHemDeleteAction(
  originalDeleteAction: DocumentActionComponent
): DocumentActionComponent {
  return function ProtectHemDeleteAction(props: DocumentActionProps) {
    if (props.type === "page") {
      const doc = (props.draft || props.published) as {
        slug?: { current?: string };
      } | null;
      if (doc?.slug?.current === "hem") {
        return null; // Hide delete for hem page
      }
    }
    return originalDeleteAction(props);
  };
}

/**
 * Publishing a news article also publishes its protected content (see
 * protectedNewsContent), so editors don't have to publish twice.
 */
export function createPublishWithProtectedContentAction(
  originalPublishAction: DocumentActionComponent
): DocumentActionComponent {
  return function PublishWithProtectedContentAction(props: DocumentActionProps) {
    const companionId = protectedContentId(props.id);
    const { publish } = useDocumentOperation(companionId, PROTECTED_CONTENT_TYPE);
    const companion = useEditState(companionId, PROTECTED_CONTENT_TYPE);
    const result = originalPublishAction(props);
    if (!result) return result;
    return {
      ...result,
      onHandle: () => {
        if (companion.draft && !publish.disabled) publish.execute();
        result.onHandle?.();
      },
    };
  };
}

/** The public site; SANITY_STUDIO_SITE_URL overrides it (e.g. a preview). */
const SITE_URL = (
  process.env.SANITY_STUDIO_SITE_URL || "https://nackamoderaterna.se"
).replace(/\/$/, "");

/**
 * "Kopiera länk" on news: copies the article's public URL, the way to share
 * a password-protected article (it isn't listed anywhere on the site).
 */
export const CopyNewsLinkAction: DocumentActionComponent = (props) => {
  const toast = useToast();
  const slug = (props.published?.slug ?? props.draft?.slug) as
    | { current?: string }
    | undefined;
  const url = slug?.current ? `${SITE_URL}/nyheter/${slug.current}` : null;
  return {
    label: "Kopiera länk",
    icon: LinkIcon,
    disabled: !url,
    title: url ? url : "Artikeln behöver en slug först",
    onHandle: () => {
      if (!url) return;
      navigator.clipboard.writeText(url).then(
        () =>
          toast.push({
            status: "success",
            title: "Länken är kopierad",
            description: props.published
              ? url
              : `${url} (fungerar när artikeln är publicerad)`,
          }),
        () =>
          toast.push({
            status: "error",
            title: "Kunde inte kopiera länken",
            description: url,
          }),
      );
    },
  };
};
