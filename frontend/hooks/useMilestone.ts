"use client";

import { useReadContract } from "wagmi";
import ProjectEscrowABI from "@/lib/abi/ProjectEscrow.json";
import { MilestoneStatus } from "@/lib/constants";

export interface MilestoneData {
  id: number;
  percentage: number;
  amount: bigint;
  status: MilestoneStatus;
  submissionHash: string;
  submissionTimestamp: number;
  reviewDeadline: number;
  updateCount: number;
}

export function useMilestoneData(escrowAddress: `0x${string}`, milestoneId: number) {
  const { data, isLoading, error, refetch } = useReadContract({
    address: escrowAddress,
    abi: ProjectEscrowABI as any,
    functionName: "milestones",
    args: [BigInt(milestoneId)],
  });

  let milestone: MilestoneData | null = null;

  if (data && Array.isArray(data)) {
    milestone = {
      id: Number(data[0]),
      percentage: Number(data[1]),
      amount: data[2] as bigint,
      status: Number(data[3]) as MilestoneStatus,
      submissionHash: data[4] as string,
      submissionTimestamp: Number(data[5]),
      reviewDeadline: Number(data[6]),
      updateCount: Number(data[7]),
    };
  }

  return { milestone, isLoading, error, refetch };
}

export function useTotalMilestones(escrowAddress: `0x${string}`) {
  const { data, isLoading } = useReadContract({
    address: escrowAddress,
    abi: ProjectEscrowABI as any,
    functionName: "totalMilestones",
  });

  return { total: data ? Number(data) : 0, isLoading };
}

export function useApprovedMilestones(escrowAddress: `0x${string}`) {
  const { data, isLoading } = useReadContract({
    address: escrowAddress,
    abi: ProjectEscrowABI as any,
    functionName: "approvedMilestones",
  });

  return { approved: data ? Number(data) : 0, isLoading };
}
