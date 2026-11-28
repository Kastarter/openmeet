"use client";

import type { BodyProps } from "./space-focus";
import { CardThumbnail } from "./thumbnails";

/** Read-only live view of a sheet (the grid arrives with the sheet editor). */
export function SheetEditor(props: BodyProps & { docName: string }) {
  return (
    <div className="size-full overflow-auto p-4" data-canvas-scroll="">
      <CardThumbnail item={props.item} target={props.target} visible width={800} />
    </div>
  );
}
