export interface RuntimeActionItem {
  due?: string;
  item: string;
  owner?: string;
}

export function validateAndNormalizeActionItems(
  value: unknown,
): RuntimeActionItem[];
