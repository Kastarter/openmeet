"use client";

import { Fragment, type ReactNode } from "react";
import * as Y from "yjs";

/**
 * A cheap, read-only rendering of a Space doc straight from its Yjs XML, for
 * live card thumbnails. Only known node names render (everything else shows
 * its children); text is plain React text, so nothing in a document can
 * inject markup.
 */

const MAX_BLOCKS = 40;

type Delta = Array<{ attributes?: Record<string, unknown>; insert: unknown }>;

function renderText(node: Y.XmlText, key: string) {
  const delta = node.toDelta() as Delta;
  return delta.map((part, index) => {
    if (typeof part.insert !== "string") return null;
    let content: ReactNode = part.insert;
    const marks = part.attributes ?? {};
    if (marks.code) content = <code className="rounded bg-muted px-0.5 font-mono">{content}</code>;
    if (marks.bold) content = <strong>{content}</strong>;
    if (marks.italic) content = <em>{content}</em>;
    if (marks.underline) content = <u>{content}</u>;
    if (marks.strike) content = <s>{content}</s>;
    if (marks.link) content = <span className="text-link underline">{content}</span>;
    return <Fragment key={`${key}-${index}`}>{content}</Fragment>;
  });
}

function renderChildren(element: Y.XmlElement | Y.XmlFragment, key: string, limit = Infinity): ReactNode[] {
  const nodes: ReactNode[] = [];
  let index = 0;
  for (const child of element.toArray()) {
    if (index >= limit) break;
    nodes.push(renderNode(child as Y.XmlElement | Y.XmlText, `${key}.${index}`));
    index += 1;
  }
  return nodes;
}

function renderNode(node: Y.XmlElement | Y.XmlText, key: string): ReactNode {
  if (node instanceof Y.XmlText) return renderText(node, key);
  const children = renderChildren(node, key);
  switch (node.nodeName) {
    case "paragraph":
      return <p key={key}>{children.length ? children : " "}</p>;
    case "heading": {
      const level = Number(node.getAttribute("level")) || 1;
      const className =
        level === 1 ? "text-[1.6em] font-semibold leading-tight" : level === 2 ? "text-[1.3em] font-semibold" : "text-[1.1em] font-semibold";
      return (
        <p className={className} key={key}>
          {children}
        </p>
      );
    }
    case "bulletList":
      return (
        <ul className="list-disc ps-5" key={key}>
          {children}
        </ul>
      );
    case "orderedList":
      return (
        <ol className="list-decimal ps-5" key={key}>
          {children}
        </ol>
      );
    case "taskList":
      return (
        <ul className="ps-1" key={key}>
          {children}
        </ul>
      );
    case "taskItem":
      return (
        <li className="flex gap-1.5" key={key}>
          <span
            aria-hidden="true"
            className={`mt-[0.3em] inline-block size-[0.9em] shrink-0 rounded-sm border border-border ${node.getAttribute("checked") === "true" || (node.getAttribute("checked") as unknown) === true ? "bg-primary" : ""}`}
          />
          <div>{children}</div>
        </li>
      );
    case "listItem":
      return <li key={key}>{children}</li>;
    case "blockquote":
      return (
        <blockquote className="border-s-2 border-border ps-2 text-muted-foreground" key={key}>
          {children}
        </blockquote>
      );
    case "codeBlock":
      return (
        <pre className="overflow-hidden rounded bg-muted p-1.5 font-mono text-[0.9em]" key={key}>
          {children}
        </pre>
      );
    case "horizontalRule":
      return <hr className="my-1 border-border" key={key} />;
    case "hardBreak":
      return <br key={key} />;
    case "table":
      return (
        <table className="w-full border-collapse" key={key}>
          <tbody>{children}</tbody>
        </table>
      );
    case "tableRow":
      return <tr key={key}>{children}</tr>;
    case "tableHeader":
      return (
        <th className="border border-border px-1 text-start font-semibold" key={key}>
          {children}
        </th>
      );
    case "tableCell":
      return (
        <td className="border border-border px-1" key={key}>
          {children}
        </td>
      );
    default:
      return <Fragment key={key}>{children}</Fragment>;
  }
}

export function DocPreview({ fragment }: { fragment: Y.XmlFragment }) {
  const blocks = renderChildren(fragment, "d", MAX_BLOCKS);
  const empty = fragment.length === 0 || (fragment.length === 1 && fragment.toString() === "<paragraph></paragraph>");
  if (empty) {
    return <p className="text-muted-foreground">Empty doc</p>;
  }
  return <div className="space-y-[0.5em] [&_li]:my-[0.15em]">{blocks}</div>;
}
