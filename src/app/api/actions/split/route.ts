import {
  ActionGetResponse,
  ActionPostRequest,
  ActionPostResponse,
  createActionHeaders,
  createPostResponse,
} from "@solana/actions";
import {
  createAssociatedTokenAccountInstruction,
  createTransferInstruction,
  getAccount,
  getAssociatedTokenAddressSync,
  TokenAccountNotFoundError,
} from "@solana/spl-token";
import {
  Connection,
  PublicKey,
  Transaction,
} from "@solana/web3.js";
import { RPC_URL, USDC_DECIMALS, USDC_MINT } from "@/lib/constants";

// Actions spec headers: CORS + X-Action-Version + X-Blockchain-Ids.
// Using createActionHeaders() satisfies the ACTIONS_CORS_HEADERS requirement
// and adds the version/chain headers that Blink inspectors expect.
const headers = createActionHeaders({
  chainId: "devnet",
  actionVersion: "2.4",
});

/** Parsed + validated bill parameters. */
interface SplitParams {
  total: number;
  people: number;
  recipient: PublicKey;
  /** Per-person share as a human-readable USDC amount (e.g. 12.5). */
  share: number;
  /** Per-person share in base units (integer, 6 decimals). */
  shareBaseUnits: bigint;
}

/**
 * Parse and validate the ?total=&people=&recipient= query params.
 * Throws an Error with a user-friendly message on any invalid input.
 */
function parseParams(url: URL): SplitParams {
  const totalRaw = url.searchParams.get("total");
  const peopleRaw = url.searchParams.get("people");
  const recipientRaw = url.searchParams.get("recipient");

  if (!totalRaw || !peopleRaw || !recipientRaw) {
    throw new Error(
      "Missing parameters. Need ?total=<usdc>&people=<n>&recipient=<wallet>."
    );
  }

  const total = Number(totalRaw);
  if (!Number.isFinite(total) || total <= 0) {
    throw new Error("Total must be a positive number of USDC.");
  }

  const people = Number(peopleRaw);
  if (!Number.isInteger(people) || people < 1) {
    throw new Error("Number of people must be a whole number of at least 1.");
  }

  let recipient: PublicKey;
  try {
    recipient = new PublicKey(recipientRaw);
  } catch {
    throw new Error("Recipient is not a valid Solana wallet address.");
  }

  // Round the per-person share to USDC's 6 decimals.
  const share = Math.round((total / people) * 10 ** USDC_DECIMALS) / 10 ** USDC_DECIMALS;
  const shareBaseUnits = BigInt(Math.round(share * 10 ** USDC_DECIMALS));

  if (shareBaseUnits <= BigInt(0)) {
    throw new Error("Per-person share rounds to zero. Increase the total.");
  }

  return { total, people, recipient, share, shareBaseUnits };
}

function errorResponse(message: string, status = 400): Response {
  return Response.json(
    { message: message || "Something went wrong building this request." },
    { status, headers }
  );
}

// --- CORS preflight ------------------------------------------------------
export const OPTIONS = async () => new Response(null, { headers });

// --- GET: render the Blink card -----------------------------------------
export const GET = async (req: Request) => {
  try {
    const url = new URL(req.url);
    const { total, people, share } = parseParams(url);

    const formattedShare = share.toFixed(2);
    const formattedTotal = total.toFixed(2);

    // Resolve the icon against the actual request host so it works on
    // localhost and the deployed origin without any env var.
    const icon = new URL("/icon.svg", url.origin).toString();

    const payload: ActionGetResponse = {
      type: "action",
      icon,
      title: "Split the Bill",
      description: `$${formattedShare} USDC per person - splitting $${formattedTotal} ${people} way${people > 1 ? "s" : ""}. Pay your share directly on Solana devnet.`,
      label: `Pay My Share ($${formattedShare})`,
      links: {
        actions: [
          {
            type: "transaction",
            label: `Pay My Share ($${formattedShare} USDC)`,
            // Relative href is resolved against this request URL; carries the
            // same bill params through to the POST handler.
            href: `/api/actions/split?total=${total}&people=${people}&recipient=${url.searchParams.get("recipient")}`,
          },
        ],
      },
    };

    return Response.json(payload, { headers });
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : "Invalid request.");
  }
};

// --- POST: build the unsigned USDC transfer transaction ------------------
export const POST = async (req: Request) => {
  try {
    const url = new URL(req.url);
    const { recipient, share, shareBaseUnits } = parseParams(url);

    const body: ActionPostRequest = await req.json();

    let payer: PublicKey;
    try {
      payer = new PublicKey(body.account);
    } catch {
      return errorResponse('Invalid "account" provided in the request body.');
    }

    const connection = new Connection(RPC_URL, "confirmed");

    // Off-curve keys (e.g. PDAs) can't own a standard ATA / sign a transfer.
    let payerAta: PublicKey;
    let recipientAta: PublicKey;
    try {
      payerAta = getAssociatedTokenAddressSync(USDC_MINT, payer);
      recipientAta = getAssociatedTokenAddressSync(USDC_MINT, recipient);
    } catch {
      return errorResponse(
        "Wallet address is not a valid token account owner (off-curve)."
      );
    }

    const instructions = [];

    // 1. Ensure the payer actually has USDC to send.
    try {
      const payerAccount = await getAccount(connection, payerAta);
      if (payerAccount.amount < shareBaseUnits) {
        const have = Number(payerAccount.amount) / 10 ** USDC_DECIMALS;
        return errorResponse(
          `Insufficient USDC. Your share is $${share.toFixed(2)} but you only have $${have.toFixed(2)} devnet USDC.`
        );
      }
    } catch (err) {
      if (err instanceof TokenAccountNotFoundError) {
        return errorResponse(
          "You don't have any devnet USDC yet. Get some from a faucet (see README), then try again."
        );
      }
      throw err;
    }

    // 2. Create the recipient's USDC token account if it doesn't exist yet.
    const recipientInfo = await connection.getAccountInfo(recipientAta);
    if (!recipientInfo) {
      instructions.push(
        createAssociatedTokenAccountInstruction(
          payer, // funder
          recipientAta,
          recipient, // owner
          USDC_MINT
        )
      );
    }

    // 3. Transfer the per-person share from payer to recipient.
    instructions.push(
      createTransferInstruction(payerAta, recipientAta, payer, shareBaseUnits)
    );

    const { blockhash } = await connection.getLatestBlockhash();
    const transaction = new Transaction({
      feePayer: payer,
      blockhash,
      lastValidBlockHeight: 0,
    }).add(...instructions);

    const payload: ActionPostResponse = await createPostResponse({
      fields: {
        type: "transaction",
        transaction,
        message: `Paid $${share.toFixed(2)} USDC — your share of the bill. Thanks!`,
      },
    });

    return Response.json(payload, { headers });
  } catch (err) {
    console.error("POST /api/actions/split error:", err);
    return errorResponse(
      err instanceof Error ? err.message : "Failed to build transaction.",
      500
    );
  }
};
