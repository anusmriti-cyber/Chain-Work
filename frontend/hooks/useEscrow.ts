"use client";

import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther } from "viem";
import EscrowFactoryABI from "@/lib/abi/EscrowFactory.json";
import ProjectEscrowABI from "@/lib/abi/ProjectEscrow.json";
import { CONTRACT_ADDRESSES } from "@/lib/constants";

// --- Factory Reads ---

export function useProjectEscrowAddress(projectId: bigint) {
  return useReadContract({
    address: CONTRACT_ADDRESSES.escrowFactory,
    abi: EscrowFactoryABI as any,
    functionName: "projectEscrows",
    args: [projectId],
  });
}

export function usePlatformFee() {
  return useReadContract({
    address: CONTRACT_ADDRESSES.escrowFactory,
    abi: EscrowFactoryABI as any,
    functionName: "platformFee",
  });
}

// --- Factory Writes ---

export function useCreateProject() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const createProject = (
    projectId: bigint,
    token: `0x${string}`,
    amount: bigint,
    ipfsHash: string,
    milestonePercentages: bigint[],
    reviewWindow: bigint,
    value?: bigint
  ) => {
    writeContract({
      address: CONTRACT_ADDRESSES.escrowFactory,
      abi: EscrowFactoryABI as any,
      functionName: "createProject",
      args: [projectId, token, amount, ipfsHash, milestonePercentages, reviewWindow],
      value: value || BigInt(0),
    });
  };

  return { createProject, hash, isPending, isConfirming, isSuccess, error };
}

// --- Escrow Reads ---

export function useEscrowClient(escrowAddress: `0x${string}`) {
  return useReadContract({
    address: escrowAddress,
    abi: ProjectEscrowABI as any,
    functionName: "client",
  });
}

export function useEscrowFreelancer(escrowAddress: `0x${string}`) {
  return useReadContract({
    address: escrowAddress,
    abi: ProjectEscrowABI as any,
    functionName: "freelancer",
  });
}

export function useEscrowStatus(escrowAddress: `0x${string}`) {
  return useReadContract({
    address: escrowAddress,
    abi: ProjectEscrowABI as any,
    functionName: "status",
  });
}

export function useEscrowTotalAmount(escrowAddress: `0x${string}`) {
  return useReadContract({
    address: escrowAddress,
    abi: ProjectEscrowABI as any,
    functionName: "totalAmount",
  });
}

export function useEscrowTotalMilestones(escrowAddress: `0x${string}`) {
  return useReadContract({
    address: escrowAddress,
    abi: ProjectEscrowABI as any,
    functionName: "totalMilestones",
  });
}

export function useEscrowIpfsHash(escrowAddress: `0x${string}`) {
  return useReadContract({
    address: escrowAddress,
    abi: ProjectEscrowABI as any,
    functionName: "ipfsBriefHash",
  });
}

export function useEscrowReviewWindow(escrowAddress: `0x${string}`) {
  return useReadContract({
    address: escrowAddress,
    abi: ProjectEscrowABI as any,
    functionName: "reviewWindow",
  });
}

export function useEscrowMilestone(escrowAddress: `0x${string}`, milestoneId: bigint) {
  return useReadContract({
    address: escrowAddress,
    abi: ProjectEscrowABI as any,
    functionName: "milestones",
    args: [milestoneId],
  });
}

// --- Escrow Writes ---

export function useAcceptProject() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const acceptProject = (escrowAddress: `0x${string}`) => {
    writeContract({
      address: escrowAddress,
      abi: ProjectEscrowABI as any,
      functionName: "acceptProject",
    });
  };

  return { acceptProject, hash, isPending, isConfirming, isSuccess, error };
}

export function useSubmitMilestone() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const submitMilestone = (
    escrowAddress: `0x${string}`,
    milestoneId: bigint,
    ipfsHash: string,
    value?: bigint
  ) => {
    writeContract({
      address: escrowAddress,
      abi: ProjectEscrowABI as any,
      functionName: "submitMilestone",
      args: [milestoneId, ipfsHash],
      value: value || BigInt(0),
    });
  };

  return { submitMilestone, hash, isPending, isConfirming, isSuccess, error };
}

export function useApproveMilestone() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const approveMilestone = (escrowAddress: `0x${string}`, milestoneId: bigint) => {
    writeContract({
      address: escrowAddress,
      abi: ProjectEscrowABI as any,
      functionName: "approveMilestone",
      args: [milestoneId],
    });
  };

  return { approveMilestone, hash, isPending, isConfirming, isSuccess, error };
}

export function useRequestRevision() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const requestRevision = (escrowAddress: `0x${string}`, milestoneId: bigint, feedbackHash: string) => {
    writeContract({
      address: escrowAddress,
      abi: ProjectEscrowABI as any,
      functionName: "requestRevision",
      args: [milestoneId, feedbackHash],
    });
  };

  return { requestRevision, hash, isPending, isConfirming, isSuccess, error };
}

export function useRaiseDispute() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const raiseDispute = (escrowAddress: `0x${string}`, milestoneId: bigint, reasonHash: string) => {
    writeContract({
      address: escrowAddress,
      abi: ProjectEscrowABI as any,
      functionName: "raiseDispute",
      args: [milestoneId, reasonHash],
    });
  };

  return { raiseDispute, hash, isPending, isConfirming, isSuccess, error };
}

export function useMutualSettle() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const mutualSettle = (
    escrowAddress: `0x${string}`,
    milestoneId: bigint,
    freelancerShare: bigint,
    clientShare: bigint
  ) => {
    writeContract({
      address: escrowAddress,
      abi: ProjectEscrowABI as any,
      functionName: "mutualSettle",
      args: [milestoneId, freelancerShare, clientShare],
    });
  };

  return { mutualSettle, hash, isPending, isConfirming, isSuccess, error };
}
