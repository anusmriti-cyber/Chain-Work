"use client";

import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { sepolia, mainnet } from "wagmi/chains";

const alchemyKey = process.env.NEXT_PUBLIC_ALCHEMY_KEY || "";

export const config = getDefaultConfig({
  appName: "ChainWork",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "demo",
  chains: [sepolia, mainnet],
  ssr: true,
});

export const ESCROW_FACTORY_ADDRESS = (process.env.NEXT_PUBLIC_ESCROW_FACTORY_ADDRESS ||
  "0x0") as `0x${string}`;

export const DISPUTE_MANAGER_ADDRESS = (process.env.NEXT_PUBLIC_DISPUTE_MANAGER_ADDRESS ||
  "0x0") as `0x${string}`;

export const REPUTATION_NFT_ADDRESS = (process.env.NEXT_PUBLIC_REPUTATION_NFT_ADDRESS ||
  "0x0") as `0x${string}`;
