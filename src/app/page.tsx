import Link from "next/link";

const STEPS = [
  ["01", "Open a check", "Total, headcount, your wallet."],
  ["02", "Share the slip", "Drop the link in any chat."],
  ["03", "Collect", "Each share settles in USDC."],
];

export default function Home() {
  return (
    <main className="min-h-dvh px-5 py-[clamp(2rem,6vw,4rem)]">
      <div className="mx-auto max-w-3xl">
        {/* Masthead */}
        <header className="rise flex items-center justify-between border-b-2 border-ink pb-3 font-mono text-[11px] uppercase tracking-[0.25em] text-ink-soft">
          <span>SplitBlink</span>
          <span>Solana · Devnet USDC</span>
        </header>

        {/* Hero */}
        <section className="rise grid gap-10 pt-[clamp(2.5rem,7vw,5rem)] md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-stamp">
              Guest Check №&nbsp;001
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.8rem,9vw,5.5rem)] font-semibold leading-[0.95] tracking-tight">
              Split the
              <br />
              check, pay
              <br />
              <span className="italic text-stamp">your share.</span>
            </h1>
            <p className="mt-6 max-w-md font-mono text-[13.5px] leading-relaxed text-ink-soft">
              SplitBlink prints any bill into a shareable slip. Drop it in
              WhatsApp or X and everyone settles their portion in USDC, straight
              from the chat — no app, no signup, no math at the table.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/create"
                className="group inline-flex items-center gap-3 bg-ink px-7 py-4 font-mono text-sm uppercase tracking-[0.18em] text-paper transition hover:bg-stamp"
              >
                Open a check
                <span className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </Link>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-soft">
                No wallet to start
              </span>
            </div>
          </div>

          {/* Mini receipt illustration */}
          <aside className="rise" style={{ animationDelay: "120ms" }}>
            <div className="bg-paper-2 p-6 shadow-[6px_8px_0_rgba(29,26,19,0.12)] [transform:rotate(1.4deg)]">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft">
                <span>Table 4</span>
                <span>4 guests</span>
              </div>
              <div className="my-4 border-t border-dashed border-line" />
              {[
                ["Dinner", "$160.00"],
                ["Drinks", "$28.00"],
                ["Tip", "$12.00"],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="flex items-baseline py-1 font-mono text-[13px]"
                >
                  <span>{k}</span>
                  <span className="leader" />
                  <span>{v}</span>
                </div>
              ))}
              <div className="my-4 border-t-2 border-double border-ink" />
              <div className="flex items-baseline justify-between font-mono text-sm font-bold">
                <span className="uppercase tracking-widest">Per guest</span>
                <span className="text-stamp">$50.00</span>
              </div>
              <div className="mt-6 barcode opacity-80" />
              <p className="mt-2 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-ink-soft">
                Thank you · settle in USDC
              </p>
            </div>
          </aside>
        </section>

        {/* Steps */}
        <section className="rise mt-[clamp(3.5rem,10vw,7rem)]">
          <div className="tear my-0" />
          <div className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-3">
            {STEPS.map(([n, title, body]) => (
              <div key={n} className="bg-paper-2 p-6">
                <span className="font-display text-3xl font-semibold text-stamp">
                  {n}
                </span>
                <h3 className="mt-2 font-mono text-sm font-bold uppercase tracking-widest">
                  {title}
                </h3>
                <p className="mt-1 font-mono text-[12px] text-ink-soft">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-16 flex items-center justify-between border-t-2 border-ink pt-4 font-mono text-[10px] uppercase tracking-[0.25em] text-ink-soft">
          <span>Devnet MVP</span>
          <span>Built on Solana Actions</span>
        </footer>
      </div>
    </main>
  );
}
