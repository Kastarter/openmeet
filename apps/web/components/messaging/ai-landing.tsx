"use client";

import { BrandIcon, Button } from "@openmeet/ui";

/**
 * The first thing a brand-new OpenMeet AI thread shows. An empty assistant chat
 * that renders the generic "no messages yet" state tells the employee nothing
 * about what the assistant can do, so an untouched thread gets this instead:
 * the assistant's own landing screen, centred in the conversation pane with the
 * ordinary composer still beneath it.
 *
 * The suggestions are deliberately limited to work the assistant genuinely
 * performs — schedule reads, meeting prep, drafting, availability and
 * cross-chat recall. Clicking one only fills the composer; nothing is sent on
 * the employee's behalf.
 */

export interface AiLandingLabels {
  /** Large centred question. */
  heading: string;
  /** One line under the heading explaining what to type. */
  subline: string;
  /** Ordered suggestion chips, each inserted verbatim into the composer. */
  suggestions: string[];
}

interface AiLandingProps {
  isArabic: boolean;
  labels: AiLandingLabels;
  /** Fills the composer with the chosen suggestion and focuses it. */
  onSelectSuggestion: (suggestion: string) => void;
}

export function AiLanding({
  isArabic,
  labels,
  onSelectSuggestion,
}: AiLandingProps) {
  return (
    <div
      className="flex w-full flex-1 flex-col items-center justify-center gap-4 px-4 py-10 text-center"
      dir={isArabic ? "rtl" : "ltr"}
    >
      <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-primary">
        <BrandIcon aria-hidden="true" icon="mark" size="lg" />
      </span>
      <div className="flex flex-col gap-1.5">
        <h2 className="text-xl font-semibold text-foreground" dir="auto">
          {labels.heading}
        </h2>
        <p className="max-w-md text-sm text-muted-foreground" dir="auto">
          {labels.subline}
        </p>
      </div>
      {labels.suggestions.length ? (
        <div className="flex max-w-2xl flex-wrap items-center justify-center gap-2 pt-2">
          {labels.suggestions.map((suggestion) => (
            <Button
              appearance="outline"
              className="min-h-11 px-4 text-sm font-normal"
              dir="auto"
              key={suggestion}
              onClick={() => onSelectSuggestion(suggestion)}
              shape="round"
              size="sm"
              type="button"
              variant="secondary"
            >
              {suggestion}
            </Button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
