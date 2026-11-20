export type RuntimeActionItemSource = "ai" | "manual";

export interface ExistingActionItemIntegrityState {
  dismissedAt: Date | string | null;
  id: string;
  normalizedText: string;
  source: RuntimeActionItemSource;
  sourceHash: string | null;
  text: string;
  userEditedAt: Date | string | null;
}

export interface GeneratedActionItemIntegrityState {
  due: string | null;
  normalizedText: string;
  owner: string | null;
  sourceHash: string;
  text: string;
}

export interface ActionItemIntegrityUpdate {
  data: Partial<GeneratedActionItemIntegrityState> & {
    source?: RuntimeActionItemSource;
  };
  id: string;
}

export interface ActionItemReconciliationPlan {
  creates: GeneratedActionItemIntegrityState[];
  deleteIds: string[];
  updates: ActionItemIntegrityUpdate[];
}

export function normalizeGeneratedActionItemText(value: string): string;

export function truncateUnicodeText(
  value: string,
  maximumCodePoints: number,
): string;

export function createActionItemSourceHash(normalizedText: string): string;

export function createLegacyFullActionItemSourceHash(text: string): string;

export function planAiActionItemReconciliation(
  existingItems: ExistingActionItemIntegrityState[],
  generatedItems: GeneratedActionItemIntegrityState[],
): ActionItemReconciliationPlan;
