"use client";

import Link from "next/link";
import { useAccount, useReadContract } from "wagmi";
import { formatEther } from "viem";
import EscrowFactoryABI from "@/lib/abi/EscrowFactory.json";
import ProjectEscrowABI from "@/lib/abi/ProjectEscrow.json";
import { CONTRACT_ADDRESSES, STATUS_LABELS, ProjectStatus } from "@/lib/constants";
import { useProjectIds } from "@/hooks/useProjects";

function ClientProjectRow({ projectId }: { projectId: number }) {
  const { address } = useAccount();
  const { data: escrowAddr } = useReadContract({
    address: CONTRACT_ADDRESSES.escrowFactory, abi: EscrowFactoryABI as any,
    functionName: "projectEscrows", args: [BigInt(projectId)],
  });

  const addr = escrowAddr as `0x${string}` | undefined;
  const isZero = !addr || addr === "0x0000000000000000000000000000000000000000";

  const { data: client } = useReadContract({ address: addr!, abi: ProjectEscrowABI as any, functionName: "client", query: { enabled: !isZero } });
  const { data: totalAmount } = useReadContract({ address: addr!, abi: ProjectEscrowABI as any, functionName: "totalAmount", query: { enabled: !isZero } });
  const { data: status } = useReadContract({ address: addr!, abi: ProjectEscrowABI as any, functionName: "status", query: { enabled: !isZero } });
  const { data: totalMilestones } = useReadContract({ address: addr!, abi: ProjectEscrowABI as any, functionName: "totalMilestones", query: { enabled: !isZero } });
  const { data: approvedMilestones } = useReadContract({ address: addr!, abi: ProjectEscrowABI as any, functionName: "approvedMilestones", query: { enabled: !isZero } });

  if (isZero || !client || (client as string).toLowerCase() !== address?.toLowerCase()) return null;

  const statusNum = Number(status ?? 0);
  const approved = Number(approvedMilestones ?? 0);
  const total = Number(totalMilestones ?? 0);

  return (
    <Link href={`/projects/${projectId}`}>
      <div className="card group cursor-pointer hover:border-brand-300 dark:hover:border-brand-700 hover:-translate-y-0.5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-100 to-purple-100 dark:from-brand-900/40 dark:to-purple-900/40 flex items-center justify-center text-sm font-bold text-brand-600 dark:text-brand-400">
              #{String(projectId).slice(-4)}
            </div>
            <div>
              <p className="font-semibold text-slate-800 dark:text-white text-sm">Project #{String(projectId).slice(-6)}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">{String(addr).slice(0, 10)}...</p>
            </div>
          </div>
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
            statusNum === ProjectStatus.ACTIVE ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400" :
            statusNum === ProjectStatus.COMPLETED ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400" :
            statusNum === ProjectStatus.CREATED ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400" :
            "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
          }`}>
            {STATUS_LABELS[statusNum]}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-50 dark:bg-surface-dark rounded-lg p-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">Locked</p>
            <p className="text-sm font-bold text-slate-800 dark:text-white font-mono">
              {totalAmount ? parseFloat(formatEther(totalAmount as bigint)).toFixed(4) : "—"} ETH
            </p>
          </div>
          <div className="bg-slate-50 dark:bg-surface-dark rounded-lg p-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">Progress</p>
            <p className="text-sm font-bold text-slate-800 dark:text-white">{approved}/{total}</p>
          </div>
          <div className="bg-slate-50 dark:bg-surface-dark rounded-lg p-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">Awaiting</p>
            <p className="text-sm font-bold text-slate-800 dark:text-white">{total - approved}</p>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function ClientDashboard() {
  const { isConnected, address } = useAccount();
  const { projectIds, isLoading } = useProjectIds();

  if (!isConnected) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="card p-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center">
            <svg className="w-8 h-8 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Connect Your Wallet</h2>
          <p className="text-slate-500 dark:text-slate-400">Connect your wallet to view your client dashboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Client Dashboard</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            <span className="font-mono text-xs">{address?.slice(0, 6)}...{address?.slice(-4)}</span>
          </p>
        </div>
        <Link href="/projects/create" className="btn-primary text-sm">+ New Project</Link>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mb-10">
        <div className="glass-card p-5 text-center">
          <p className="text-3xl font-bold gradient-text">—</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Total Projects</p>
        </div>
        <div className="glass-card p-5 text-center">
          <p className="text-3xl font-bold gradient-text">—</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">ETH Locked</p>
        </div>
        <div className="glass-card p-5 text-center">
          <p className="text-3xl font-bold gradient-text">—</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Completed</p>
        </div>
      </div>

      <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Your Projects</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        {isLoading ? (
          <p className="col-span-full text-center text-slate-500 py-4">Loading your projects...</p>
        ) : projectIds.length === 0 ? (
          <p className="col-span-full text-center text-slate-500 py-4">No projects found.</p>
        ) : (
          projectIds.map((id) => <ClientProjectRow key={id} projectId={id} />)
        )}
      </div>
    </div>
  );
}
