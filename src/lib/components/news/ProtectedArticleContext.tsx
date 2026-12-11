"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  getProtectedContent,
  unlockArticle,
  type ProtectedContent,
} from "@/app/(app)/nyheter/[slug]/actions";

type Status = "loading" | "locked" | "unlocked";

type ProtectedArticleState = {
  status: Status;
  content: ProtectedContent | null;
  /** Tries the password; resolves to whether it was right. */
  unlock: (password: string) => Promise<boolean>;
};

const ProtectedArticleContext = createContext<ProtectedArticleState | null>(null);

/**
 * Holds the unlock state of a protected article, shared by the article
 * body (ProtectedArticle) and the sidebar's attachments (ProtectedDocuments).
 */
export function ProtectedArticleProvider({
  slug,
  children,
}: {
  slug: string;
  children: ReactNode;
}) {
  const [status, setStatus] = useState<Status>("loading");
  const [content, setContent] = useState<ProtectedContent | null>(null);

  // A returning visitor may already have a valid access cookie.
  useEffect(() => {
    let cancelled = false;
    getProtectedContent(slug)
      .then((result) => {
        if (cancelled) return;
        if (result.locked) {
          setStatus("locked");
        } else {
          setContent(result.content);
          setStatus("unlocked");
        }
      })
      .catch(() => {
        if (!cancelled) setStatus("locked");
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const unlock = useCallback(
    async (password: string) => {
      const result = await unlockArticle(slug, password);
      if (!result.ok) return false;
      setContent(result.content);
      setStatus("unlocked");
      return true;
    },
    [slug],
  );

  const value = useMemo(
    () => ({ status, content, unlock }),
    [status, content, unlock],
  );

  return (
    <ProtectedArticleContext.Provider value={value}>
      {children}
    </ProtectedArticleContext.Provider>
  );
}

export function useProtectedArticle(): ProtectedArticleState {
  const state = useContext(ProtectedArticleContext);
  if (!state) {
    throw new Error("useProtectedArticle must be used inside ProtectedArticleProvider");
  }
  return state;
}
