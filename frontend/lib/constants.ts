export const CONTRACT_ADDRESSES = {
  escrowFactory: (process.env.NEXT_PUBLIC_ESCROW_FACTORY_ADDRESS || "0x0") as `0x${string}`,
  disputeManager: (process.env.NEXT_PUBLIC_DISPUTE_MANAGER_ADDRESS || "0x0") as `0x${string}`,
  reputationNFT: (process.env.NEXT_PUBLIC_REPUTATION_NFT_ADDRESS || "0x0") as `0x${string}`,
} as const;

// Project status enum matching Solidity
export enum ProjectStatus {
  CREATED = 0,
  ACTIVE = 1,
  COMPLETED = 2,
  CANCELLED = 3,
}

// Milestone status enum matching Solidity
export enum MilestoneStatus {
  PENDING = 0,
  SUBMITTED = 1,
  REVISION_REQUESTED = 2,
  APPROVED = 3,
  AUTO_APPROVED = 4,
  DISPUTED = 5,
}

export const STATUS_LABELS: Record<number, string> = {
  [ProjectStatus.CREATED]: "Open",
  [ProjectStatus.ACTIVE]: "Active",
  [ProjectStatus.COMPLETED]: "Completed",
  [ProjectStatus.CANCELLED]: "Cancelled",
};

export const MILESTONE_STATUS_LABELS: Record<number, string> = {
  [MilestoneStatus.PENDING]: "Pending",
  [MilestoneStatus.SUBMITTED]: "Submitted",
  [MilestoneStatus.REVISION_REQUESTED]: "Revision Requested",
  [MilestoneStatus.APPROVED]: "Approved",
  [MilestoneStatus.AUTO_APPROVED]: "Auto-Approved",
  [MilestoneStatus.DISPUTED]: "Disputed",
};

export const MILESTONE_STATUS_COLORS: Record<number, { bg: string; text: string; border: string }> = {
  [MilestoneStatus.PENDING]: { bg: "bg-slate-100 dark:bg-slate-800", text: "text-slate-600 dark:text-slate-400", border: "border-slate-300 dark:border-slate-600" },
  [MilestoneStatus.SUBMITTED]: { bg: "bg-blue-50 dark:bg-blue-950", text: "text-blue-600 dark:text-blue-400", border: "border-blue-300 dark:border-blue-700" },
  [MilestoneStatus.REVISION_REQUESTED]: { bg: "bg-amber-50 dark:bg-amber-950", text: "text-amber-600 dark:text-amber-400", border: "border-amber-300 dark:border-amber-700" },
  [MilestoneStatus.APPROVED]: { bg: "bg-emerald-50 dark:bg-emerald-950", text: "text-emerald-600 dark:text-emerald-400", border: "border-emerald-300 dark:border-emerald-700" },
  [MilestoneStatus.AUTO_APPROVED]: { bg: "bg-emerald-50 dark:bg-emerald-950", text: "text-emerald-600 dark:text-emerald-400", border: "border-emerald-300 dark:border-emerald-700" },
  [MilestoneStatus.DISPUTED]: { bg: "bg-red-50 dark:bg-red-950", text: "text-red-600 dark:text-red-400", border: "border-red-300 dark:border-red-700" },
};
