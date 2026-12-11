import {
  useDocumentOperation,
  useEditState,
  type DocumentActionComponent,
  type DocumentActionProps,
} from "sanity";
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
