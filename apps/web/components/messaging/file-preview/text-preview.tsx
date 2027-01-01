"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { FileViewerState } from "@openmeet/ui";
import { FileWarning, LoaderCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { highlightCode } from "@/components/messaging/file-preview/highlight";
import { MESSAGE_MARKDOWN_ELEMENTS, safeMessagingHref } from "@/lib/messaging/message-markdown";

import type { PreviewCopy } from "./preview-copy";

const MAX_BYTES = 512 * 1_024;

type TextMode = "code" | "json" | "markdown" | "text";

function prettyJson(text: string) {
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}

export function TextPreview({
  copy,
  fallback,
  language,
  mode,
  url,
}: {
  copy: PreviewCopy;
  fallback: React.ReactNode;
  language: string | null;
  mode: TextMode;
  url: string;
}) {
  const [state, setState] = useState<
    | { status: "loading" }
    | { status: "error" }
    | { status: "ready"; text: string; truncated: boolean }
  >({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      try {
        const response = await workspaceFetch(url, { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("preview failed");
        const blob = await response.blob();
        const text = await blob.slice(0, MAX_BYTES).text();
        setState({ status: "ready", text, truncated: blob.size > MAX_BYTES });
      } catch {
        if (!controller.signal.aborted) setState({ status: "error" });
      }
    })();
    return () => controller.abort();
  }, [url]);

  const highlighted = useMemo(() => {
    if (state.status !== "ready" || mode === "markdown" || mode === "text") return null;
    const source = mode === "json" && !state.truncated ? prettyJson(state.text) : state.text;
    return highlightCode(source, mode === "json" ? "json" : language);
  }, [language, mode, state]);

  if (state.status === "loading") {
    return <FileViewerState icon={<LoaderCircle className="animate-spin" />} title={copy.loadingPreview} />;
  }
  if (state.status === "error") {
    return (
      <FileViewerState
        action={fallback}
        description={copy.previewFailedDetail}
        icon={<FileWarning />}
        title={copy.previewFailed}
      />
    );
  }

  return (
    <div className="h-full overflow-auto">
      {state.truncated ? (
        <p className="sticky top-0 border-b border-border bg-background px-4 py-2 text-[12px] text-muted-foreground">
          {copy.truncated}
        </p>
      ) : null}
      {mode === "markdown" ? (
        <div className="mx-auto w-full max-w-3xl sm:py-4">
        <article
          className="portal-messaging-rich-text portal-file-preview-markdown bg-background px-5 py-6 text-[15px] leading-relaxed sm:rounded-xl sm:border sm:border-border sm:px-8"
          dir="auto"
        >
          <ReactMarkdown
            allowedElements={[...MESSAGE_MARKDOWN_ELEMENTS]}
            remarkPlugins={[remarkGfm]}
            skipHtml
            unwrapDisallowed
            urlTransform={(value) => safeMessagingHref(value) ?? ""}
          >
            {state.text}
          </ReactMarkdown>
        </article>
        </div>
      ) : highlighted ? (
        <pre className="om-code min-h-full bg-background p-4 text-[13px] leading-5">
          {/* highlight.js escapes the source; its output only adds span tags. */}
          <code dangerouslySetInnerHTML={{ __html: highlighted }} />
        </pre>
      ) : (
        <pre className="min-h-full whitespace-pre-wrap break-words bg-background p-4 font-mono text-[13px] leading-5 text-foreground" dir="auto">
          {state.text}
        </pre>
      )}
    </div>
  );
}
