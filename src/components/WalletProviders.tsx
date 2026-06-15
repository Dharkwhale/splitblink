"use client";

import { useMemo } from "react";
import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import "@solana/wallet-adapter-react-ui/styles.css";
import { CLIENT_RPC_URL } from "@/lib/constants";

/**
 * Solana wallet-adapter context. An empty `wallets` array relies on the Wallet
 * Standard, so Phantom/Solflare/etc. are auto-detected without bundling each
 * adapter. WalletModalProvider supplies the connect modal the Blink card opens.
 */
export function WalletProviders({ children }: { children: React.ReactNode }) {
  const wallets = useMemo(() => [], []);

  return (
    <ConnectionProvider endpoint={CLIENT_RPC_URL}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>{children}</WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
