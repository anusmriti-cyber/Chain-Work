"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useAccount, useReadContract } from "wagmi";
import { formatEther } from "viem";
import EscrowFactoryABI from "@/lib/abi/EscrowFactory.json";
import ProjectEscrowABI from "@/lib/abi/ProjectEscrow.json";
import { CONTRACT_ADDRESSES, STATUS_LABELS, MilestoneStatus } from "@/lib/constants";
import { useMilestoneData } from "@/hooks/useMilestone";
import { useAcceptProject, useApproveMilestone, useSubmitMilestone, useMutualSettle } from "@/hooks/useEscrow";
import { useIPFS } from "@/hooks/useIPFS";
import MilestoneCard from "@/components/MilestoneCard";
import UpdateCounter from "@/components/UpdateCounter";
import DisputeModal from "@/components/DisputeModal";
import FileUpload from "@/components/FileUpload";

function MilestoneRow({ escrowAddress, milestoneId, isClient, isFreelancer }: {
  escrowAddress: `0x${string}`; milestoneId: number; isClient: boolean; isFreelancer: boolean;
}) {
  const { milestone } = useMilestoneData(escrowAddress, milestoneId);
  const { approveMilestone, isPending: approving } = useApproveMilestone();
  const { submitMilestone, isPending: submitting } = useSubmitMilestone();
  const { mutualSettle, isPending: settling } = useMutualSettle();
  const [showDispute, setShowDispute] = useState(false);
  const [showSubmit, setShowSubmit] = useState(false);
  const [showSettle, setShowSettle] = useState(false);
  const [submitCid, setSubmitCid] = useState("");
  const [freelancerPct, setFreelancerPct] = useState(50);

  if (!milestone) return <div className="card animate-pulse h-40" />;

  const handleSubmitWork = () => {
    if (!submitCid) return;
    const value = milestone.updateCount > 5 ? BigInt(1000000000000000) : 0n;
    submitMilestone(escrowAddress, BigInt(milestoneId), submitCid, value);
    setShowSubmit(false);
  };

  const handleSettle = () => {
    const total = milestone.amount;
    const freelancerShare = (total * BigInt(freelancerPct)) / 100n;
    const clientShare = total - freelancerShare;
    mutualSettle(escrowAddress, BigInt(milestoneId), freelancerShare, clientShare);
    setShowSettle(false);
  };

  return (
    <>
      <MilestoneCard
        stage={milestoneId}
        percentage={milestone.percentage}
        amount={milestone.amount}
        status={milestone.status}
        updateCount={milestone.updateCount}
        reviewDeadline={milestone.reviewDeadline}
        isClient={isClient}
        isFreelancer={isFreelancer}
        onApprove={() => approveMilestone(escrowAddress, BigInt(milestoneId))}
        onSubmit={() => setShowSubmit(true)}
        onRaiseDispute={() => setShowDispute(true)}
        onMutualSettle={() => setShowSettle(true)}
        isPending={approving || submitting || settling}
      />

      {showSubmit && (
        <div className="card border-brand-200 dark:border-brand-800 space-y-4">
          <h4 className="font-semibold text-slate-800 dark:text-white">Submit Work for Milestone #{milestoneId + 1}</h4>
          <FileUpload onUploaded={setSubmitCid} label="Upload Deliverable" />
          <div className="flex gap-3">
            <button onClick={handleSubmitWork} disabled={!submitCid || submitting} className="btn-primary text-sm flex-1">
              {submitting ? "Submitting..." : "Submit On-Chain"}
            </button>
            <button onClick={() => setShowSubmit(false)} className="btn-secondary text-sm">Cancel</button>
          </div>
        </div>
      )}

      {showSettle && (
        <div className="card border-purple-200 dark:border-purple-800 space-y-4">
          <h4 className="font-semibold text-slate-800 dark:text-white">🤝 Mutual Settlement — Milestone #{milestoneId + 1}</h4>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Both parties must propose the <strong>exact same split</strong> for it to execute. Total: {parseFloat(formatEther(milestone.amount)).toFixed(4)} ETH
          </p>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Freelancer gets: {freelancerPct}%</label>
              <input type="range" min={0} max={100} value={freelancerPct} onChange={(e) => setFreelancerPct(Number(e.target.value))}
                className="w-full accent-purple-500" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-purple-50 dark:bg-purple-950/30 rounded-lg p-3 text-center">
                <p className="text-xs text-purple-500 dark:text-purple-400">Freelancer</p>
                <p className="text-lg font-bold text-purple-700 dark:text-purple-300 font-mono">
                  {(parseFloat(formatEther(milestone.amount)) * freelancerPct / 100).toFixed(4)} ETH
                </p>
              </div>
              <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-3 text-center">
                <p className="text-xs text-blue-500 dark:text-blue-400">Client</p>
                <p className="text-lg font-bold text-blue-700 dark:text-blue-300 font-mono">
                  {(parseFloat(formatEther(milestone.amount)) * (100 - freelancerPct) / 100).toFixed(4)} ETH
                </p>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={handleSettle} disabled={settling} className="btn-primary text-sm flex-1 !bg-gradient-to-r !from-purple-500 !to-purple-600">
              {settling ? "Proposing..." : "Propose Settlement"}
            </button>
            <button onClick={() => setShowSettle(false)} className="btn-secondary text-sm">Cancel</button>
          </div>
        </div>
      )}

      <DisputeModal isOpen={showDispute} onClose={() => setShowDispute(false)} escrowAddress={escrowAddress} milestoneId={milestoneId} />
    </>
  );
}

export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = Number(params.id);
  const { address } = useAccount();
  const { acceptProject, isPending: accepting, isSuccess: accepted } = useAcceptProject();

  const { data: escrowAddr } = useReadContract({
    address: CONTRACT_ADDRESSES.escrowFactory, abi: EscrowFactoryABI as any,
    functionName: "projectEscrows", args: [BigInt(projectId)],
  });

  const addr = escrowAddr as `0x${string}` | undefined;
  const isZero = !addr || addr === "0x0000000000000000000000000000000000000000";

  const { data: client } = useReadContract({ address: addr!, abi: ProjectEscrowABI as any, functionName: "client", query: { enabled: !isZero } });
  const { data: freelancer } = useReadContract({ address: addr!, abi: ProjectEscrowABI as any, functionName: "freelancer", query: { enabled: !isZero } });
  const { data: totalAmount } = useReadContract({ address: addr!, abi: ProjectEscrowABI as any, functionName: "totalAmount", query: { enabled: !isZero } });
  const { data: totalMilestones } = useReadContract({ address: addr!, abi: ProjectEscrowABI as any, functionName: "totalMilestones", query: { enabled: !isZero } });
  const { data: status } = useReadContract({ address: addr!, abi: ProjectEscrowABI as any, functionName: "status", query: { enabled: !isZero } });
  const { data: ipfsHash } = useReadContract({ address: addr!, abi: ProjectEscrowABI as any, functionName: "ipfsBriefHash", query: { enabled: !isZero } });
  const { data: reviewWindow } = useReadContract({ address: addr!, abi: ProjectEscrowABI as any, functionName: "reviewWindow", query: { enabled: !isZero } });

  if (isZero) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="card p-12">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Project Not Found</h2>
          <p className="text-slate-500">Project #{projectId} doesn&apos;t exist on this factory.</p>
        </div>
      </div>
    );
  }

  const isClient = address?.toLowerCase() === (client as string)?.toLowerCase();
  const isFreelancer = address?.toLowerCase() === (freelancer as string)?.toLowerCase();
  const noFreelancer = !freelancer || freelancer === "0x0000000000000000000000000000000000000000";
  const milestoneCount = totalMilestones ? Number(totalMilestones) : 0;
  const statusNum = status !== undefined ? Number(status) : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="card mb-8">
        <div className="flex flex-col sm:flex-row items-start justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Project #{projectId}</h1>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-400">
                {STATUS_LABELS[statusNum]}
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-mono break-all">
              Escrow: {addr}
            </p>
          </div>
          {noFreelancer && !isClient && (
            <button onClick={() => acceptProject(addr!)} disabled={accepting} className="btn-primary text-sm shrink-0">
              {accepting ? "Accepting..." : "✋ Accept Project"}
            </button>
          )}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-50 dark:bg-surface-dark rounded-xl p-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">Total Budget</p>
            <p className="text-lg font-bold text-slate-800 dark:text-white font-mono">
              {totalAmount ? parseFloat(formatEther(totalAmount as bigint)).toFixed(4) : "—"} ETH
            </p>
          </div>
          <div className="bg-slate-50 dark:bg-surface-dark rounded-xl p-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">Milestones</p>
            <p className="text-lg font-bold text-slate-800 dark:text-white">{milestoneCount}</p>
          </div>
          <div className="bg-slate-50 dark:bg-surface-dark rounded-xl p-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">Review Window</p>
            <p className="text-lg font-bold text-slate-800 dark:text-white">
              {reviewWindow ? `${Number(reviewWindow) / 86400}d` : "—"}
            </p>
          </div>
          <div className="bg-slate-50 dark:bg-surface-dark rounded-xl p-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">Client</p>
            <p className="text-sm font-mono text-slate-800 dark:text-white truncate">
              {client ? `${String(client).slice(0, 6)}...${String(client).slice(-4)}` : "—"}
            </p>
          </div>
        </div>

        {!!freelancer && !noFreelancer && (
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Freelancer: <span className="font-mono text-slate-800 dark:text-white">{String(freelancer).slice(0, 6)}...{String(freelancer).slice(-4)}</span>
            </p>
          </div>
        )}
      </div>

      {/* Milestones */}
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Milestones</h2>
      <div className="space-y-4">
        {Array.from({ length: milestoneCount }, (_, i) => (
          <MilestoneRow key={i} escrowAddress={addr!} milestoneId={i} isClient={isClient} isFreelancer={isFreelancer} />
        ))}
      </div>
    </div>
  );
}
