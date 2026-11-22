"use client";

import { Button, Dialog } from "@openmeet/ui";
import { CredentialsPanel } from "@/components/agents/webhook-dev-tools";
import type { AgentIssuedSecretsDto } from "@/lib/agents/catalog";

/** Shows credentials that the server returns exactly once, after a rotation. */
export function SecretsDialog({
  onClose,
  origin,
  secrets,
}: {
  onClose: () => void;
  origin: string;
  secrets: AgentIssuedSecretsDto | null;
}) {
  return (
    <Dialog disablePointerDismissal onOpenChange={(open) => !open && onClose()} open={Boolean(secrets)}>
      <Dialog.Popup layout="sectioned" size="form">
        <Dialog.Header>
          <Dialog.HeaderContent>
            <Dialog.Title>Copy your new credentials</Dialog.Title>
            <Dialog.Description>
              The old secrets and tokens stopped working. Update your agent with these.
            </Dialog.Description>
          </Dialog.HeaderContent>
        </Dialog.Header>
        <Dialog.Body>{secrets ? <CredentialsPanel origin={origin} secrets={secrets} /> : null}</Dialog.Body>
        <Dialog.Footer layout="horizontal">
          <Button onClick={onClose}>I saved them</Button>
        </Dialog.Footer>
      </Dialog.Popup>
    </Dialog>
  );
}
