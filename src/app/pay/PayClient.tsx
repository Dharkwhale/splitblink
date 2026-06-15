"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PublicKey } from "@solana/web3.js";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { WalletProviders } from "@/components/WalletProviders";
import { BlinkCard } from "@/components/BlinkCard";

function isValidWallet(value: string): boolean {
  try {
    // eslint-disable-next-line no-new
    new PublicKey(value);
    return true;
  } catch {
    return false;
  }
}

export default function PayClient() {
  const params = useSearchParams();

  const total = params.get("total") ?? "";
  const people = params.get("people") ?? "";
  const recipient = params.get("recipient") ?? "";

  const totalNum = Number(total);
  const peopleNum = Number(people);

  const valid =
    Number.isFinite(totalNum) &&
    totalNum > 0 &&
    Number.isInteger(peopleNum) &&
    peopleNum >= 1 &&
    isValidWallet(recipient);

  const share = valid ? (totalNum / peopleNum).toFixed(2) : null;

  const actionUrl = useMemo(() => {
    if (!valid || typeof window === "undefined") return "";
    return `${window.location.origin}/api/actions/split?total=${totalNum}&people=${peopleNum}&recipient=${recipient}`;
  }, [valid, totalNum, peopleNum, recipient]);

  return (
    <main className="min-h-dvh px-5 py-[clamp(2rem,6vw,4rem)]">
      <div className="mx-auto max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="font-mono text-[11px] uppercase tracking-[0.25em] text-ink-soft transition hover:text-stamp"
          >
            ← SplitBlink
          </Link>
          {valid && (
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-soft">
              Your share: <span className="text-stamp">${share}</span>
            </span>
          )}
        </div>

        {!valid ? (
          <div className="receipt-shadow border border-stamp/30 bg-paper-2 p-7 text-center">
            <h1 className="font-display text-2xl font-semibold">
              This split link looks incomplete
            </h1>
            <p className="mt-3 font-mono text-[12px] leading-relaxed text-ink-soft">
              A valid link needs a positive total, a whole number of people, and
              a valid Solana recipient address. Ask whoever sent it to generate a
              fresh one.
            </p>
            <Link
              href="/create"
              className="mt-6 inline-block bg-ink px-6 py-3 font-mono text-[11px] uppercase tracking-[0.18em] text-paper transition hover:bg-stamp"
            >
              Create a split
            </Link>
          </div>
        ) : (
          <WalletProviders>
            <div className="flex flex-col gap-5">
              <header className="text-center">
                <h1 className="font-display text-3xl font-semibold tracking-tight">
                  Pay your share
                </h1>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.25em] text-ink-soft">
                  ${share} USDC · 1 of {peopleNum} · Solana devnet
                </p>
              </header>

              {/* Wallet connect — the card's button also triggers connect. */}
              <div className="flex justify-center [&_.wallet-adapter-button]:!bg-ink [&_.wallet-adapter-button]:!font-mono [&_.wallet-adapter-button]:!rounded-none [&_.wallet-adapter-button]:!text-xs [&_.wallet-adapter-button]:!uppercase [&_.wallet-adapter-button]:!tracking-[0.18em]">
                <WalletMultiButton />
              </div>

              <BlinkCard actionUrl={actionUrl} />

              <p className="text-center font-mono text-[10px] uppercase tracking-[0.25em] text-ink-soft">
                Set Phantom to devnet · needs devnet USDC
              </p>
            </div>
          </WalletProviders>
        )}
      </div>
    </main>
  );
}
