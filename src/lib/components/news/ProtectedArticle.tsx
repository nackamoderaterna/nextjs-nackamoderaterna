"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { Label } from "@/lib/components/ui/label";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { portableTextComponents } from "@/lib/components/shared/PortableTextComponents";
import { cn } from "@/lib/utils";
import type { ProtectedImageBlock } from "@/app/(app)/nyheter/[slug]/actions";
import { useProtectedArticle } from "./ProtectedArticleContext";

const components: PortableTextComponents = {
  ...portableTextComponents,
  types: {
    ...portableTextComponents.types,
    // Body images come through the media route, which checks the cookie.
    protectedImage: ({ value }: { value: ProtectedImageBlock }) => (
      <div className="my-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${value.src}?w=1200&auto=format`}
          alt={value.alt}
          width={value.width}
          height={value.height}
          loading="lazy"
          className="w-full h-auto max-h-[32rem] object-contain rounded-lg"
        />
        {value.alt && (
          <p className="text-sm text-muted-foreground text-center mt-2 my-0">
            {value.alt}
          </p>
        )}
      </div>
    ),
  },
};

/**
 * The protected part of an article: a password form until the visitor
 * unlocks it, then the protected text. `readMore` (article suggestions) is
 * shown under either. `afterPublicText` is true when public text is
 * shown above it.
 */
export function ProtectedArticle({
  readMore,
  afterPublicText = false,
}: {
  readMore?: ReactNode;
  afterPublicText?: boolean;
}) {
  const { status, content } = useProtectedArticle();
  const bodyRef = useRef<HTMLDivElement>(null);
  const [justUnlocked, setJustUnlocked] = useState(false);

  // Move focus to the text after unlocking, not when a returning visitor's
  // cookie unlocks it on load.
  useEffect(() => {
    if (status === "unlocked" && justUnlocked) bodyRef.current?.focus();
  }, [status, justUnlocked]);

  if (status === "loading") {
    return (
      <div className="max-w-3xl space-y-3" aria-busy="true" aria-label="Laddar artikeln">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    );
  }

  if (status === "unlocked" && content) {
    return (
      <div className="max-w-3xl">
        <div
          ref={bodyRef}
          tabIndex={-1}
          className="outline-none motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500"
        >
          <PortableText value={content.body as never} components={components} />
        </div>
        {readMore}
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <PasswordForm
        onUnlocked={() => setJustUnlocked(true)}
        afterPublicText={afterPublicText}
      />
      {readMore}
    </div>
  );
}

function PasswordForm({
  onUnlocked,
  afterPublicText,
}: {
  onUnlocked: () => void;
  afterPublicText: boolean;
}) {
  const { unlock } = useProtectedArticle();
  const inputId = useId();
  const errorId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [failures, setFailures] = useState(0);
  const [shake, setShake] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!password || pending) return;
    setPending(true);
    try {
      if (await unlock(password)) {
        onUnlocked();
        return;
      }
      setFailures((count) => count + 1);
      setShake(true);
      requestAnimationFrame(() => inputRef.current?.select());
    } catch {
      setFailures((count) => count + 1);
    } finally {
      setPending(false);
    }
  }

  const hasError = failures > 0;

  return (
    <div
      className={cn(
        "rounded-lg border border-border p-6 md:p-8",
        shake && "motion-safe:animate-shake",
      )}
      onAnimationEnd={() => setShake(false)}
    >
      <div className="flex items-start gap-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-primary/10 text-brand-primary">
          <Lock className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold text-foreground">
            {afterPublicText
              ? "Resten av artikeln är lösenordsskyddad"
              : "Den här artikeln är lösenordsskyddad"}
          </h2>
          <p className="mt-1 text-muted-foreground">
            {afterPublicText
              ? "Ange lösenordet du har fått för att läsa resten och ladda ner skyddade dokument."
              : "Ange lösenordet du har fått för att läsa artikeln och ladda ner bifogade dokument."}
          </p>

          <form onSubmit={handleSubmit} className="mt-5 grid gap-2">
            <Label htmlFor={inputId}>Lösenord</Label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Input
                  ref={inputRef}
                  id={inputId}
                  type={visible ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  aria-invalid={hasError || undefined}
                  aria-describedby={errorId}
                  className={cn("pr-10", hasError && "border-destructive")}
                />
                <button
                  type="button"
                  onClick={() => setVisible((v) => !v)}
                  aria-label={visible ? "Dölj lösenordet" : "Visa lösenordet"}
                  aria-pressed={visible}
                  className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {visible ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              <Button type="submit" disabled={!password || pending}>
                {pending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    Låser upp…
                  </>
                ) : (
                  "Lås upp"
                )}
              </Button>
            </div>
            <div id={errorId} aria-live="polite" className="min-h-5 text-sm">
              {hasError && (
                <p className="text-destructive">
                  Fel lösenord. Kontrollera stavningen och försök igen.
                </p>
              )}
              {failures >= 2 && (
                <p className="mt-1 text-muted-foreground">
                  Har du inte fått något lösenord?{" "}
                  <Link
                    href="/kontakt"
                    className="text-brand-primary underline underline-offset-2"
                  >
                    Kontakta oss
                  </Link>
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
