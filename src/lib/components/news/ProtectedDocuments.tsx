"use client";

import { FileDown, Lock } from "lucide-react";
import { Sidebar } from "@/lib/components/shared/Sidebar";
import { SidebarList, SidebarListItem } from "@/lib/components/shared/SidebarList";
import { useProtectedArticle } from "./ProtectedArticleContext";

/**
 * The sidebar's attachments for a protected article: a count while locked,
 * download links (through the media route) once unlocked.
 */
export function ProtectedDocuments({
  documentCount,
  heading,
}: {
  documentCount: number;
  heading: string;
}) {
  const { status, content } = useProtectedArticle();

  if (documentCount === 0) return null;

  if (status === "unlocked" && content) {
    if (content.documents.length === 0) return null;
    return (
      <Sidebar heading={heading}>
        <SidebarList>
          {content.documents.map((doc) => (
            <SidebarListItem
              key={doc.href}
              title={doc.title}
              href={doc.href}
              external
              download={doc.filename}
              icon={<FileDown className="h-4 w-4 text-brand-primary" />}
            />
          ))}
        </SidebarList>
      </Sidebar>
    );
  }

  return (
    <Sidebar heading={heading}>
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <Lock className="mt-0.5 size-4 shrink-0 text-brand-primary" aria-hidden="true" />
        <span>
          {documentCount} bifogade dokument – lås upp artikeln för att ladda ner
        </span>
      </p>
    </Sidebar>
  );
}
