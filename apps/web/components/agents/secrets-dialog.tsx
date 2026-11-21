"use client";

import { Button, Dialog, SecretValue } from "@openmeet/ui";
import { TriangleAlert } from "lucide-react";
import type { AgentIssuedSecretsDto } from "@/lib/agents/catalog";

/** Shows credentials that the server returns exactly once. */
export function SecretsDialog({
  onClose,
  secrets,
}: {
  onClose: () => void;
  secrets: AgentIssuedSecretsDto | null;
}) {
  return (
    <Dialog disablePointerDismissal onOpenChange={(open) => !open && onClose()} open={Boolean(secrets)}>
      <Dialog.Popup layout="sectioned" size="form">
        <Dialog.Header>
          <Dialog.HeaderContent>
            <Dialog.Title>Copy your agent credentials</Dialog.Title>
            <Dialog.Description>
              Your agent uses the client ID and secret to get an access token, and the signing secret to check that events come from OpenMeet.
            </Dialog.Description>
          </Dialog.HeaderContent>
        </Dialog.Header>
        <Dialog.Body>
          <div className="flex flex-col gap-4">
            <p className="flex items-start gap-2 rounded-xl bg-soft-warning px-3 py-2.5 text-sm text-soft-warning-foreground">
              <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              You will not see the secrets again. Store them in your agent&apos;s secret manager now. If you lose them, rotate them.
            </p>
            {secrets?.clientId ? <SecretValue label="Client ID" value={secrets.clientId} /> : null}
            {secrets?.clientSecret ? <SecretValue label="Client secret" value={secrets.clientSecret} /> : null}
            {secrets?.signingSecret ? <SecretValue label="Signing secret" value={secrets.signingSecret} /> : null}
            <p className="text-sm text-secondary-foreground">
              Scopes: <code className="font-mono text-[13px]">agent-conversations:read agent-conversations:write</code>
            </p>
          </div>
        </Dialog.Body>
        <Dialog.Footer layout="horizontal">
          <Button onClick={onClose}>I saved them</Button>
        </Dialog.Footer>
      </Dialog.Popup>
    </Dialog>
  );
}
