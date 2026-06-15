"use client";

import "@dialectlabs/blinks/index.css";
import { Blink, setProxyUrl, useAction } from "@dialectlabs/blinks";
import { useBlinkSolanaWalletAdapter } from "@dialectlabs/blinks/hooks/solana";
import { CLIENT_RPC_URL } from "@/lib/constants";

// Make the renderer fully independent of dial.to infrastructure: fetch our own
// action endpoint directly instead of routing through proxy.dial.to.
setProxyUrl("");

/**
 * Renders an interactive Blink card for a given action API URL and wires its
 * "Pay My Share" button to the connected Solana wallet.
 *
 * securityLevel="all" is required because our action isn't in Dialect's public
 * registry (this is a self-hosted devnet app), so it would otherwise be blocked.
 */
export function BlinkCard({ actionUrl }: { actionUrl: string }) {
  const { adapter } = useBlinkSolanaWalletAdapter(CLIENT_RPC_URL);
  const { action, isLoading } = useAction({ url: actionUrl });

  if (isLoading) {
    return (
      <div className="rounded-xl border border-line bg-paper-2 p-6 text-center font-mono text-sm text-ink-soft">
        Loading the check…
      </div>
    );
  }

  if (!action) {
    return (
      <div className="rounded-xl border border-stamp/40 bg-paper-2 p-6 text-center font-mono text-sm text-stamp">
        Couldn&apos;t load this split. Check the link and try again.
      </div>
    );
  }

  return (
    <Blink
      blink={action}
      adapter={adapter}
      securityLevel="all"
      stylePreset="default"
    />
  );
}
