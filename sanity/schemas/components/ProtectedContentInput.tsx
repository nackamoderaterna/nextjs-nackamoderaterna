import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { Button, Card, Stack, Text } from "@sanity/ui";
import { useClient, useFormValue } from "sanity";
import { useIntentLink } from "sanity/router";
import {
  PROTECTED_CONTENT_TYPE,
  protectedContentId,
} from "../documents/newsShared";

type Status = "loading" | "missing" | "draft" | "published";

const STATUS_TEXT: Record<Status, string> = {
  loading: "Kontrollerar…",
  missing:
    "Inget skyddat innehåll ännu. Öppna det för att lägga till text, dokument och lösenord.",
  draft:
    "Det skyddade innehållet har opublicerade ändringar. Publicera artikeln (eller det skyddade innehållet) för att de ska synas.",
  published: "Det skyddade innehållet är publicerat.",
};

/**
 * Shown on a protected news article: the state of its protected content and
 * a button that opens it. The field itself stores nothing.
 */
export function ProtectedContentInput() {
  const newsId = useFormValue(["_id"]) as string | undefined;
  const client = useClient({ apiVersion: "2024-01-01" });
  const [status, setStatus] = useState<Status>("loading");
  const id = newsId ? protectedContentId(newsId) : null;
  const link = useIntentLink({
    intent: "edit",
    params: { id: id ?? "", type: PROTECTED_CONTENT_TYPE },
  });

  useEffect(() => {
    if (!id) return;
    const params = { id, draftId: `drafts.${id}` };
    const load = () =>
      client
        .fetch<{ published: boolean; draft: boolean }>(
          `{"published": defined(*[_id == $id][0]._id), "draft": defined(*[_id == $draftId][0]._id)}`,
          params,
          { perspective: "raw" },
        )
        .then((result) =>
          setStatus(result.draft ? "draft" : result.published ? "published" : "missing"),
        )
        .catch(() => setStatus("missing"));
    load();
    // Listener events arrive before queries see the change.
    const subscription = client
      .listen(`*[_id in [$id, $draftId]]`, params, { visibility: "query" })
      .subscribe(() => void load());
    return () => subscription.unsubscribe();
  }, [client, id]);

  if (!id) return null;

  return (
    <Card padding={3} radius={2} tone={status === "published" ? "positive" : "caution"} border>
      <Stack space={3}>
        <Text size={1}>{STATUS_TEXT[status]}</Text>
        <div>
          <Button
            as="a"
            href={link.href}
            onClick={link.onClick}
            icon={Lock}
            text={status === "missing" ? "Lägg till skyddat innehåll" : "Öppna skyddat innehåll"}
            tone="primary"
            mode="ghost"
          />
        </div>
      </Stack>
    </Card>
  );
}
