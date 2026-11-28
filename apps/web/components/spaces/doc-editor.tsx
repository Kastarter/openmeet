"use client";

import { SPACE_DOC_FIELD } from "@/lib/spaces/doc-schema-field";

import { useItemDoc, useYjsVersion } from "./collab";
import { DocPreview } from "./doc-preview";
import type { FocusProps } from "./space-focus";

/** Read-only live view of a doc (co-editing arrives with the Tiptap editor). */
export function DocEditor({ docName }: FocusProps & { docName: string; headerSlot: HTMLDivElement | null }) {
  const item = useItemDoc(docName);
  const fragment = item?.doc.getXmlFragment(SPACE_DOC_FIELD) ?? null;
  useYjsVersion(fragment);
  return (
    <div className="size-full overflow-auto" data-canvas-scroll="">
      <div className="mx-auto max-w-3xl px-6 py-10 text-[15px] leading-relaxed">
        {fragment && item?.synced ? <DocPreview fragment={fragment} /> : null}
      </div>
    </div>
  );
}
