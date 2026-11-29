import { screen } from "@testing-library/react-native";
import { StyleSheet } from "react-native";

/**
 * Accessibility audit for a rendered React Native tree (tests only).
 *
 * Walks the host elements and reports every interactive one (a press
 * handler, an accessibility tap, or an interactive role) that:
 * - has no accessible name: no `accessibilityLabel` and no text inside it;
 * - is too small to hit: a fixed height or width that, with its `hitSlop`,
 *   stays under 44 pt (`hitTarget`). Content-sized controls are skipped,
 *   since their size is only known on a device.
 *
 * Use it after rendering a screen or component:
 *
 *   await render(<Screen />);
 *   expect(auditAccessibility()).toEqual([]);
 */
export interface A11yIssue {
  issue: "no-label" | "small-target";
  /** Role, test id and what the element says, to find it. */
  element: string;
  detail?: string;
}

const MIN_TARGET = 44;
const INTERACTIVE_ROLES = new Set(["button", "link", "tab", "switch", "checkbox", "radio", "menuitem", "adjustable", "togglebutton", "imagebutton"]);

interface HostNode {
  type: string;
  props: Record<string, unknown>;
  children: (HostNode | string)[] | null;
}

export function auditAccessibility(root: HostNode = screen.root as unknown as HostNode): A11yIssue[] {
  const issues: A11yIssue[] = [];
  visit(root, issues);
  return issues;
}

function visit(node: HostNode, issues: A11yIssue[]) {
  if (isInteractive(node) && !isHidden(node)) {
    const name = accessibleName(node);
    const element = describe(node, name);
    if (!name) issues.push({ element, issue: "no-label" });
    const small = smallTarget(node);
    if (small) issues.push({ detail: small, element, issue: "small-target" });
  }
  for (const child of node.children ?? []) {
    if (typeof child !== "string") visit(child, issues);
  }
}

function isInteractive(node: HostNode) {
  const props = node.props;
  if (props.disabled === true) return false;
  if (typeof props.onClick === "function" || typeof props.onAccessibilityTap === "function") return true;
  // TextInput hosts carry their own role and label rules; Switch is checked by role.
  if (node.type === "RCTSinglelineTextInputView" || node.type === "RCTMultilineTextInputView" || node.type === "TextInput") return false;
  const role = (props.accessibilityRole ?? props.role) as string | undefined;
  return Boolean(role && INTERACTIVE_ROLES.has(role) && (typeof props.onResponderRelease === "function" || typeof props.onPress === "function"));
}

function isHidden(node: HostNode) {
  return node.props.accessibilityElementsHidden === true || node.props.importantForAccessibility === "no-hide-descendants";
}

function accessibleName(node: HostNode): string {
  const label = node.props.accessibilityLabel ?? node.props["aria-label"];
  if (typeof label === "string" && label.trim()) return label.trim();
  return textContent(node).replace(/\s+/g, " ").trim();
}

function textContent(node: HostNode | string): string {
  if (typeof node === "string") return node;
  if (node.props.accessibilityElementsHidden === true) return "";
  return (node.children ?? []).map(textContent).join(" ");
}

function describe(node: HostNode, name: string) {
  const role = (node.props.accessibilityRole as string | undefined) ?? node.type;
  const id = node.props.testID ? `#${String(node.props.testID)}` : "";
  return `${role}${id}${name ? ` "${name.slice(0, 40)}"` : ""}`;
}

function smallTarget(node: HostNode): string | null {
  const style = StyleSheet.flatten(node.props.style as never) as Record<string, unknown> | undefined;
  if (!style) return null;
  const slop = normalizeSlop(node.props.hitSlop);
  const height = fixed(style.height) ?? fixed(style.minHeight);
  const width = fixed(style.width) ?? fixed(style.minWidth);
  const problems: string[] = [];
  if (height !== null && height + slop.top + slop.bottom < MIN_TARGET) problems.push(`height ${height}+${slop.top + slop.bottom}`);
  if (width !== null && width + slop.left + slop.right < MIN_TARGET) problems.push(`width ${width}+${slop.left + slop.right}`);
  return problems.length ? problems.join(", ") : null;
}

function fixed(value: unknown): number | null {
  return typeof value === "number" ? value : null;
}

function normalizeSlop(value: unknown) {
  if (typeof value === "number") return { bottom: value, left: value, right: value, top: value };
  const slop = (value ?? {}) as Partial<Record<"bottom" | "left" | "right" | "top", number>>;
  return { bottom: slop.bottom ?? 0, left: slop.left ?? 0, right: slop.right ?? 0, top: slop.top ?? 0 };
}
