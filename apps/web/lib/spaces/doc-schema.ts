import type { AnyExtension } from "@tiptap/core";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { TableKit } from "@tiptap/extension-table";
import StarterKit from "@tiptap/starter-kit";

/**
 * The ProseMirror schema of a Space doc. The browser editor, the collab
 * server's importers (Markdown, Word) and the exporters all build from this
 * list, so a document written by one always parses in the others. Change it
 * only additively: nodes stored in Yjs that the schema no longer knows are
 * dropped on load.
 *
 * Undo/redo comes from the Yjs undo manager in the browser (Collaboration),
 * so StarterKit's history is off.
 */
export { SPACE_DOC_FIELD } from "./doc-schema-field";

export function spaceDocExtensions(): AnyExtension[] {
  return [
    StarterKit.configure({
      link: {
        autolink: true,
        openOnClick: false,
        protocols: ["http", "https", "mailto"],
      },
      undoRedo: false,
    }),
    TaskList,
    TaskItem.configure({ nested: true }),
    TableKit.configure({ table: { resizable: false } }),
  ];
}
