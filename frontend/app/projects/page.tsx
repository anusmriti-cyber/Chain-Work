"use client";

import { useState } from "react";
import Link from "next/link";
import { useReadContract } from "wagmi";
import { formatEther } from "viem";
import EscrowFactoryABI from "@/lib/abi/EscrowFactory.json";
import ProjectEscrowABI from "@/lib/abi/ProjectEscrow.json";
import { CONTRACT_ADDRESSES, STATUS_LABELS, ProjectStatus } from "@/lib/constants";
import { useProjectIds } from "@/hooks/useProjects";

function ProjectCard({ projectId }: { projectId: number }) {
  const { data: escrowAddr } = useReadContract({
    address: CONTRACT_ADDRESSES.escrowFactory,
    abi: EscrowFactoryABI as any,
    functionName: "projectEscrows",
    args: [BigInt(projectId)],
  });

  const addr = escrowAddr as `0x${string}` | undefined;
  const isZero = !addr || addr === "0x0000000000000000000000000000000000000000";

  const { data: client } = useReadContract({ address: addr!, abi: ProjectEscrowABI as any, functionName: "client", query: { enabled: !isZero } });
  const { data: totalAmount } = useReadContract({ address: addr!, abi: ProjectEscrowABI as any, functionName: "totalAmount", query: { enabled: !isZero } });
  const { data: totalMilestones } = useReadContract({ address: addr!, abi: ProjectEscrowABI as any, functionName: "totalMilestones", query: { enabled: !isZero } });
  const { data: status } = useReadContract({ address: addr!, abi: ProjectEscrowABI as any, functionName: "status", query: { enabled: !isZero } });
  const { data: ipfsHash } = useReadContract({ address: addr!, abi: ProjectEscrowABI as any, functionName: "ipfsBriefHash", query: { enabled: !isZero } });

  if (isZero) return null;

  const statusNum = status !== undefined ? Number(status) : 0;
  const statusLabel = STATUS_LABELS[statusNum] || "Unknown";
  const statusColor = statusNum === ProjectStatus.CREATED
    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400"
    : statusNum === ProjectStatus.ACTIVE
    ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400"
    : statusNum === ProjectStatus.COMPLETED
    ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
    : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400";

  return (
    <Link href={`/projects/${projectId}`}>
      <div className="card group cursor-pointer hover:border-brand-300 dark:hover:border-brand-700 hover:-translate-y-1">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-100 to-purple-100 dark:from-brand-900/40 dark:to-purple-900/40 flex items-center justify-center text-xs font-bold text-brand-600 dark:text-brand-400">
              #{String(projectId).slice(-4)}
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusColor}`}>
              {statusLabel}
            </span>
          </div>
        </div>

        <h3 className="font-bold text-slate-800 dark:text-white mb-1 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
          Project #{String(projectId).slice(-6)}
        </h3>

        {!!ipfsHash && (
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate mb-4">
            Brief: {String(ipfsHash).slice(0, 20)}...
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-50 dark:bg-surface-dark rounded-lg p-2.5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Budget</p>
            <p className="text-sm font-bold text-slate-800 dark:text-white font-mono">
              {totalAmount ? parseFloat(formatEther(totalAmount as bigint)).toFixed(4) : "—"} ETH
            </p>
          </div>
          <div className="bg-slate-50 dark:bg-surface-dark rounded-lg p-2.5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Milestones</p>
            <p className="text-sm font-bold text-slate-800 dark:text-white">
              {totalMilestones ? Number(totalMilestones) : "—"}
            </p>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/50">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Client: <span className="font-mono">{client ? `${String(client).slice(0, 6)}...${String(client).slice(-4)}` : "—"}</span>
          </p>
        </div>
      </div>
    </Link>
  );
}

export default function ProjectsPage() {
  const { projectIds, isLoading } = useProjectIds();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Marketplace</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Browse open projects and find work</p>
        </div>
        <Link href="/projects/create" className="btn-primary text-sm">
          + Create Project
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <p className="col-span-full text-center text-slate-500 py-10">Loading projects from blockchain...</p>
        ) : projectIds.length === 0 ? (
          <p className="col-span-full text-center text-slate-500 py-10">No projects found.</p>
        ) : (
          projectIds.map((id) => <ProjectCard key={id} projectId={id} />)
        )}
      </div>

      <div className="text-center mt-12">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Showing {projectIds.length} latest projects
        </p>
      </div>
    </div>
  );
}
