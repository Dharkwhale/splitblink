# SplitBlink

Split a bill and let everyone pay their share in **USDC** straight from a shared link — powered by [Solana Actions / Blinks](https://solana.com/docs/advanced/actions). No app, no signup, no database. This is a **devnet MVP**.

Drop a SplitBlink link into WhatsApp or X and (in a Blink-enabled client) it unfurls into a "Pay My Share" card. The payer signs one transaction in their wallet and their portion lands in the recipient's wallet.

---

## How it works

```
/create  ──►  generates a link encoding the bill in query params
                 https://<app>/api/actions/split?total=50&people=4&recipient=<wallet>
                                  │
        Blink client (dial.to, X, Phantom) fetches it
                                  │
   GET  /api/actions/split  ──►  ActionGetResponse (title, "$12.50 per person", button)
   POST /api/actions/split  ──►  unsigned USDC transfer tx (payer → recipient)
                                  │
                 wallet signs & submits on devnet
```

- **No database.** The bill (total, people, recipient) is encoded entirely in the URL query string.
- **No custom on-chain program.** Transfers use the existing SPL Token program via `@solana/spl-token`.
- The per-person share is `total / people`, rounded to USDC's 6 decimals.
- If the **recipient** doesn't have a USDC token account yet, the transaction includes a create-ATA instruction (funded by the payer).

### Key files

| Path | Purpose |
| --- | --- |
| [src/app/api/actions/split/route.ts](src/app/api/actions/split/route.ts) | GET (Blink card) + POST (build tx) + OPTIONS (CORS) |
| [src/lib/constants.ts](src/lib/constants.ts) | USDC mint, RPC endpoint, icon |
| [public/actions.json](public/actions.json) | Marks the domain as Blink-enabled |
| [src/app/create/page.tsx](src/app/create/page.tsx) | Link-builder form with copy buttons |
| [next.config.ts](next.config.ts) | CORS headers for `actions.json` |

---

## Tech stack

- **Next.js 16** (App Router) + **TypeScript** + **Tailwind CSS v4**
- `@solana/actions` — Actions/Blinks spec helpers (`createActionHeaders`, `createPostResponse`)
- `@solana/web3.js` (v1) + `@solana/spl-token` — transaction construction
- Solana **devnet**, devnet USDC mint `4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU`
- Deploy target: **Vercel**

---

## Local development

```bash
npm install
npm run dev
```

The app runs at `http://localhost:3000` (or the next free port). Useful URLs:

- `/` — landing page
- `/create` — build a split link
- `/api/actions/split?total=50&people=4&recipient=<wallet>` — the raw action endpoint

### Quick API checks

```bash
# GET — should return ActionGetResponse JSON
curl "http://localhost:3000/api/actions/split?total=50&people=4&recipient=<wallet>"

# POST — should return { transaction: "<base64>" } for a funded account,
# or a friendly error otherwise
curl -X POST "http://localhost:3000/api/actions/split?total=50&people=4&recipient=<wallet>" \
  -H "Content-Type: application/json" \
  -d '{"account":"<your-wallet>"}'
```

---

## Testing the full flow on devnet

1. **Switch Phantom to devnet.** Phantom → Settings → Developer Settings → Testnet Mode (Solana → Devnet).
2. **Get devnet SOL** (for fees): https://faucet.solana.com — paste your wallet, request an airdrop on devnet.
3. **Get devnet USDC** for the mint above. Options:
   - **SPL Token Faucet:** https://spl-token-faucet.com/?token-name=USDC-Dev (mint `4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU`)
   - **Circle faucet:** https://faucet.circle.com (select Solana Devnet)
   - Or use the `spl-token` CLI against the mint if you have access.
4. **Open the Blinks Inspector:** https://dial.to/devnet
   - Paste your action endpoint, e.g. `https://<your-app>/api/actions/split?total=50&people=4&recipient=<wallet>`
   - Confirm the card renders: title "Split the Bill", "$12.50 USDC per person", and a "Pay My Share" button.
   - Click **Pay My Share**, approve in Phantom (devnet), and confirm the transaction lands.
5. Verify the recipient received their share on https://explorer.solana.com (set cluster to **devnet**).

> **Tip:** for local testing without deploying, expose your dev server with a tunnel (e.g. `ngrok http 3000`) and paste the public HTTPS tunnel URL into the inspector — Blink clients require a public HTTPS URL.

---

## Deploying to Vercel

1. Push this repo to GitHub.
2. Import it at https://vercel.com/new — framework auto-detects as Next.js.
3. (Optional) set environment variables:
   - `SOLANA_RPC_URL` — a dedicated devnet RPC (Helius/QuickNode) for reliability; defaults to the public devnet endpoint.
   - `NEXT_PUBLIC_BASE_URL` — your deployed origin (e.g. `https://splitblink.vercel.app`) so the Blink icon resolves to the bundled `/icon.svg`.
4. Deploy. Your Blink endpoint is `https://<app>/api/actions/split?...` and `actions.json` is served at `https://<app>/actions.json`.

---

## Error handling

The API returns friendly JSON messages (`{ "message": "..." }`) for:

- Missing / non-positive total, non-integer or zero people, invalid recipient address
- A share that rounds to zero USDC
- Off-curve (non-wallet) account addresses
- Payer with **no devnet USDC account** or **insufficient balance**

---

## Limitations (v1)

- Devnet only; no auth, no database, no persistence beyond the URL.
- Each payer pays an equal share (`total / people`); no per-person custom amounts.
- No tracking of who has paid — the recipient just sees incoming transfers.

## License

MIT — see [LICENSE](LICENSE).
