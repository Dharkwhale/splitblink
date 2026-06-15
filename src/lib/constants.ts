import { clusterApiUrl, PublicKey } from "@solana/web3.js";

/**
 * Solana devnet USDC mint (provided by Solana / Circle for devnet testing).
 * 6 decimals, like mainnet USDC.
 */
export const USDC_MINT = new PublicKey(
  "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU"
);

/** USDC uses 6 decimals. */
export const USDC_DECIMALS = 6;

/**
 * RPC endpoint. Override with SOLANA_RPC_URL in the environment for a
 * dedicated/faster devnet endpoint; otherwise fall back to the public one.
 */
export const RPC_URL = process.env.SOLANA_RPC_URL ?? clusterApiUrl("devnet");

/**
 * RPC endpoint used in the browser (wallet connection + Blink card signing).
 * Must be a NEXT_PUBLIC_ var to be available client-side; falls back to the
 * public devnet endpoint.
 */
export const CLIENT_RPC_URL =
  process.env.NEXT_PUBLIC_RPC_URL ?? clusterApiUrl("devnet");

/** Icon shown in the Blink card. Absolute URL is required by the Actions spec. */
export const ICON_URL =
  process.env.NEXT_PUBLIC_BASE_URL
    ? `${process.env.NEXT_PUBLIC_BASE_URL}/icon.svg`
    : "https://raw.githubusercontent.com/solana-labs/wallet-adapter/master/packages/wallets/icons/usdc.svg";
