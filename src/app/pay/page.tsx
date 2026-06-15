"use client";

import { Suspense } from "react";
import dynamic from "next/dynamic";

// Wallet adapter + Blink renderer touch browser-only APIs, so load them
// client-side only (no SSR).
const PayClient = dynamic(() => import("./PayClient"), { ssr: false });

export default function PayPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-dvh place-items-center px-5">
          <p className="font-mono text-sm text-ink-soft">Loading the check…</p>
        </main>
      }
    >
      <PayClient />
    </Suspense>
  );
}
