"use client";

import { useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import { Badge, Button, Switch } from "@openmeet/ui";
import type { AgentScope } from "@/lib/agent-gateway/scopes";
import { SCOPE_DISPLAY, SCOPE_GROUP_ORDER } from "@/app/agent/authorize/scope-display";

/**
 * Requested permissions as grouped rows with a switch each. Every scope that
 * stays on posts as `approved_scope`; the server keeps only scopes that were
 * requested, so switching one off narrows the grant and nothing can widen it.
 */
export function ConsentPermissions({
  onChange,
  scopes,
  selected,
}: {
  onChange: (next: Set<AgentScope>) => void;
  scopes: AgentScope[];
  selected: Set<AgentScope>;
}) {
  const groups = useMemo(
    () =>
      SCOPE_GROUP_ORDER.map((group) => ({
        group,
        scopes: scopes.filter((scope) => SCOPE_DISPLAY[scope].group === group),
      })).filter((entry) => entry.scopes.length > 0),
    [scopes],
  );

  return (
    <div className="flex flex-col gap-4">
      {groups.map(({ group, scopes: groupScopes }) => (
        <section aria-label={group} key={group}>
          <h2 className="mb-1 text-xs font-medium text-muted-foreground">{group}</h2>
          <ul className="flex flex-col divide-y divide-border-subtle">
            {groupScopes.map((scope) => {
              const display = SCOPE_DISPLAY[scope];
              const Icon = display.icon;
              const on = selected.has(scope);
              const labelId = `scope-${scope.replace(/[^a-z]/gi, "-")}`;
              return (
                <li className="flex min-h-14 items-center gap-3 py-2" key={scope}>
                  <Icon aria-hidden="true" className="size-[18px] shrink-0 text-secondary-foreground" strokeWidth={1.75} />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-medium text-foreground" id={labelId}>
                      {display.label}
                      {display.write ? (
                        <Badge color="warning" size="xs" variant="soft">
                          Can make changes
                        </Badge>
                      ) : null}
                    </p>
                    <p className="text-[13px] leading-5 text-muted-foreground">{display.description}</p>
                  </div>
                  <Switch
                    aria-labelledby={labelId}
                    checked={on}
                    className="shrink-0"
                    onCheckedChange={(checked) => {
                      const next = new Set(selected);
                      if (checked) next.add(scope);
                      else next.delete(scope);
                      onChange(next);
                    }}
                    size="sm"
                  />
                  {on ? <input name="approved_scope" type="hidden" value={scope} /> : null}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

function FooterButtons({
  allowDisabled,
  denyAction,
}: {
  allowDisabled: boolean;
  denyAction: (formData: FormData) => void | Promise<void>;
}) {
  const { pending } = useFormStatus();
  const [selected, setSelected] = useState<"allow" | "deny" | null>(null);
  return (
    <div className="flex gap-3">
      <Button
        appearance="outline"
        className="min-h-11 flex-1"
        disabled={pending}
        formAction={denyAction}
        formNoValidate
        onClick={() => setSelected("deny")}
        size="md"
        type="submit"
        variant="secondary"
      >
        {pending && selected === "deny" ? "Cancelling…" : "Cancel"}
      </Button>
      <Button
        className="min-h-11 flex-1"
        disabled={pending || allowDisabled}
        onClick={() => setSelected("allow")}
        size="md"
        type="submit"
        variant="primary"
      >
        {pending && selected === "allow" ? "Allowing…" : "Allow"}
      </Button>
    </div>
  );
}

/**
 * The consent form: permissions with switches and a sticky footer. Allow uses
 * the form's action; Cancel overrides it with `formAction`.
 */
export function ConsentForm({
  approveAction,
  denyAction,
  footerNote,
  hiddenFields,
  scopes,
}: {
  approveAction: (formData: FormData) => void | Promise<void>;
  denyAction: (formData: FormData) => void | Promise<void>;
  footerNote: React.ReactNode;
  hiddenFields: Record<string, string>;
  scopes: AgentScope[];
}) {
  const [selected, setSelected] = useState<Set<AgentScope>>(() => new Set(scopes));
  return (
    <form action={approveAction} className="flex flex-col">
      {Object.entries(hiddenFields).map(([name, value]) => (
        <input key={name} name={name} type="hidden" value={value} />
      ))}
      <ConsentPermissions onChange={setSelected} scopes={scopes} selected={selected} />
      <div className="sticky bottom-0 -mx-5 mt-5 rounded-b-[15px] border-t border-border-subtle bg-dialog px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:-mx-6 sm:px-6">
        <FooterButtons allowDisabled={selected.size === 0} denyAction={denyAction} />
        <p className="mt-3 text-center text-xs text-muted-foreground">{footerNote}</p>
      </div>
    </form>
  );
}
