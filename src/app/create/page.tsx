"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PublicKey } from "@solana/web3.js";

function isValidWallet(value: string): boolean {
  try {
    // eslint-disable-next-line no-new
    new PublicKey(value);
    return true;
  } catch {
    return false;
  }
}

export default function CreatePage() {
  const [total, setTotal] = useState("");
  const [people, setPeople] = useState("");
  const [recipient, setRecipient] = useState("");
  const [copied, setCopied] = useState<"blink" | "raw" | null>(null);

  const totalNum = Number(total);
  const peopleNum = Number(people);

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (total !== "" && (!Number.isFinite(totalNum) || totalNum <= 0))
      e.total = "Enter a positive amount.";
    if (people !== "" && (!Number.isInteger(peopleNum) || peopleNum < 1))
      e.people = "Whole number, 1 or more.";
    if (recipient !== "" && !isValidWallet(recipient))
      e.recipient = "Not a valid Solana address.";
    return e;
  }, [total, totalNum, people, peopleNum, recipient]);

  const ready =
    totalNum > 0 &&
    Number.isInteger(peopleNum) &&
    peopleNum >= 1 &&
    isValidWallet(recipient) &&
    Object.keys(errors).length === 0;

  const share = ready ? (totalNum / peopleNum).toFixed(2) : null;

  const { rawUrl, payUrl } = useMemo(() => {
    if (!ready) return { rawUrl: "", payUrl: "" };
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const raw = `${origin}/api/actions/split?total=${totalNum}&people=${peopleNum}&recipient=${recipient}`;
    // Self-hosted pay page — renders the interactive Blink card on our own
    // domain, no third-party inspector required.
    const pay = `${origin}/pay?total=${totalNum}&people=${peopleNum}&recipient=${recipient}`;
    return { rawUrl: raw, payUrl: pay };
  }, [ready, totalNum, peopleNum, recipient]);

  async function copy(text: string, which: "blink" | "raw") {
    await navigator.clipboard.writeText(text);
    setCopied(which);
    setTimeout(() => setCopied(null), 1800);
  }

  // Computed after mount so server/client initial render agree (no hydration
  // mismatch from locale/timezone differences).
  const [today, setToday] = useState("");
  useEffect(() => {
    setToday(
      new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      })
    );
  }, []);

  return (
    <main className="min-h-dvh px-5 py-[clamp(2rem,6vw,4rem)]">
      <div className="mx-auto max-w-md">
        <Link
          href="/"
          className="rise mb-6 inline-block font-mono text-[11px] uppercase tracking-[0.25em] text-ink-soft transition hover:text-stamp"
        >
          ← SplitBlink
        </Link>

        {/* The guest check */}
        <div className="rise receipt-shadow relative">
          <div className="relative bg-paper-2 px-7 pb-8 pt-8">
          {ready && (
            <div className="stamp pointer-events-none absolute right-4 top-20 z-10 font-mono text-[11px] [transform:rotate(-11deg)]">
              Split {peopleNum} ways
            </div>
          )}

          {/* Header */}
          <div className="text-center">
            <h1 className="font-display text-3xl font-semibold tracking-tight">
              Guest Check
            </h1>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.3em] text-ink-soft">
              SplitBlink{today ? ` · ${today}` : ""}
            </p>
          </div>

          <div className="my-6 border-t border-dashed border-line" />

          {/* Line-item inputs */}
          <div className="space-y-5">
            <CheckRow label="Total bill" suffix="USDC" error={errors.total}>
              <input
                inputMode="decimal"
                placeholder="0.00"
                value={total}
                onChange={(e) => setTotal(e.target.value)}
                className="r-input text-base"
              />
            </CheckRow>

            <CheckRow label="Splitting between" suffix="guests" error={errors.people}>
              <input
                inputMode="numeric"
                placeholder="0"
                value={people}
                onChange={(e) => setPeople(e.target.value)}
                className="r-input text-base"
              />
            </CheckRow>

            <div>
              <p className="font-mono text-[13px] uppercase tracking-wide">
                Pay to <span className="text-ink-soft">(your wallet)</span>
              </p>
              <input
                placeholder="Solana address"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="r-input mt-1 break-all text-left text-[12.5px]"
              />
              <div className="mt-1 border-b border-dotted border-line" />
              {errors.recipient && (
                <p className="mt-1 font-mono text-[11px] text-stamp">
                  {errors.recipient}
                </p>
              )}
            </div>
          </div>

          {/* Total due */}
          <div className="my-6 border-t-2 border-double border-ink" />
          <div className="flex items-end justify-between">
            <span className="font-mono text-[13px] font-bold uppercase tracking-widest">
              Due / guest
            </span>
            <span className="font-display text-4xl font-semibold leading-none">
              {share ? (
                <>
                  <span className="text-ink-soft">$</span>
                  {share}
                </>
              ) : (
                <span className="text-ink-soft">$ —</span>
              )}
            </span>
          </div>

          {/* Barcode footer */}
          <div className="mt-8 barcode opacity-80" />
          <p className="mt-2 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-ink-soft">
            {ready ? "Slip ready · tear off below" : "Fill the check to print a slip"}
          </p>
          </div>
          {/* Torn bottom edge */}
          <div className="torn-strip h-3.5 bg-paper-2" />
        </div>

        {/* Tear-off stubs */}
        {ready && (
          <div className="rise mt-1 space-y-4 pt-7">
            <Stub
              n="A"
              title="Shareable pay link"
              hint="Share this anywhere. It opens an interactive pay card on this site — your guests connect a wallet and pay their share in USDC. No app needed."
              value={payUrl}
              copied={copied === "blink"}
              onCopy={() => copy(payUrl, "blink")}
            />
            <Stub
              n="B"
              title="Raw action endpoint"
              hint="The underlying Solana Action API (for Blink inspectors / debugging)."
              value={rawUrl}
              copied={copied === "raw"}
              onCopy={() => copy(rawUrl, "raw")}
            />
          </div>
        )}
      </div>
    </main>
  );
}

function CheckRow({
  label,
  suffix,
  error,
  children,
}: {
  label: string;
  suffix: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-baseline font-mono text-[13px] uppercase tracking-wide">
        <span>{label}</span>
        <span className="leader" />
        <span className="flex min-w-0 items-baseline gap-1.5">
          <span className="w-24">{children}</span>
          <span className="text-[10px] text-ink-soft">{suffix}</span>
        </span>
      </div>
      <div className="border-b border-dotted border-line" />
      {error && <p className="mt-1 font-mono text-[11px] text-stamp">{error}</p>}
    </div>
  );
}

function Stub({
  n,
  title,
  hint,
  value,
  copied,
  onCopy,
}: {
  n: string;
  title: string;
  hint: string;
  value: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="relative border-2 border-dashed border-line bg-paper-2 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-stamp">
            Stub {n}
          </span>
          <h2 className="font-mono text-sm font-bold uppercase tracking-wide">
            {title}
          </h2>
        </div>
        <button
          onClick={onCopy}
          className="shrink-0 bg-ink px-4 py-2 font-mono text-[11px] uppercase tracking-[0.15em] text-paper transition hover:bg-stamp"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-ink-soft">
        {hint}
      </p>
      <input
        readOnly
        value={value}
        onFocus={(e) => e.target.select()}
        className="mt-3 w-full truncate border border-line bg-paper px-3 py-2 font-mono text-[11px] text-ink"
      />
    </div>
  );
}
