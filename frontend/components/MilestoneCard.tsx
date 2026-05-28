"use client";

import { MilestoneStatus, MILESTONE_STATUS_LABELS, MILESTONE_STATUS_COLORS } from "@/lib/constants";
import { formatEther } from "viem";

interface MilestoneCardProps {
  stage: number;
  description?: string;
  percentage: number;
  amount: bigint;
  status: MilestoneStatus;
  updateCount: number;
  reviewDeadline?: number;
  isClient: boolean;
  isFreelancer: boolean;
  onApprove?: () => void;
  onSubmit?: () => void;
  onRequestRevision?: () => void;
  onRaiseDispute?: () => void;
  onMutualSettle?: () => void;
  isPending?: boolean;
}

export default function MilestoneCard({
  stage,
  description,
  percentage,
  amount,
  status,
  updateCount,
  reviewDeadline,
  isClient,
  isFreelancer,
  onApprove,
  onSubmit,
  onRequestRevision,
  onRaiseDispute,
  onMutualSettle,
  isPending,
}: MilestoneCardProps) {
  const colors = MILESTONE_STATUS_COLORS[status];
  const label = MILESTONE_STATUS_LABELS[status];
  const isActive = status === MilestoneStatus.PENDING || status === MilestoneStatus.SUBMITTED || status === MilestoneStatus.REVISION_REQUESTED;

  return (
    <div
      className={`relative rounded-2xl border ${colors.border} ${colors.bg}
        p-5 transition-all duration-300 hover:shadow-lg
        ${isActive ? "ring-1 ring-brand-400/30 dark:ring-brand-500/20" : ""}
        group`}
    >
      {/* Stage badge */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold
            ${status === MilestoneStatus.APPROVED || status === MilestoneStatus.AUTO_APPROVED
              ? "bg-emerald-500 text-white"
              : "bg-white dark:bg-surface-dark text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600"
            }`}
          >
            {status === MilestoneStatus.APPROVED || status === MilestoneStatus.AUTO_APPROVED ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              `#${stage + 1}`
            )}
          </div>
          <div>
            <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
              Milestone {stage + 1}
            </h4>
            {description && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                {description}
              </p>
            )}
          </div>
        </div>

        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${colors.text} ${colors.bg} border ${colors.border}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${
            status === MilestoneStatus.SUBMITTED ? "bg-blue-500 animate-pulse" :
            status === MilestoneStatus.DISPUTED ? "bg-red-500 animate-pulse" :
            status === MilestoneStatus.APPROVED || status === MilestoneStatus.AUTO_APPROVED ? "bg-emerald-500" :
            "bg-slate-400"
          }`} />
          {label}
        </span>
      </div>

      {/* Amount & percentage */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex-1 bg-white/60 dark:bg-black/20 rounded-lg p-3">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-0.5">Allocation</p>
          <p className="text-lg font-bold text-slate-800 dark:text-white font-mono">
            {percentage / 100}%
          </p>
        </div>
        <div className="flex-1 bg-white/60 dark:bg-black/20 rounded-lg p-3">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-0.5">Value</p>
          <p className="text-lg font-bold text-slate-800 dark:text-white font-mono">
            {parseFloat(formatEther(amount)).toFixed(4)}
            <span className="text-xs text-slate-400 ml-1">ETH</span>
          </p>
        </div>
      </div>

      {/* Review deadline indicator */}
      {reviewDeadline && reviewDeadline > 0 && status === MilestoneStatus.SUBMITTED && (
        <div className="mb-4 p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
          <p className="text-xs text-blue-600 dark:text-blue-400">
            ⏰ Review deadline: {new Date(reviewDeadline * 1000).toLocaleString()}
          </p>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2">
        {isClient && status === MilestoneStatus.SUBMITTED && onApprove && (
          <button
            onClick={onApprove}
            disabled={isPending}
            className="flex-1 px-4 py-2 rounded-xl text-sm font-semibold text-white
              bg-gradient-to-r from-emerald-500 to-emerald-600
              hover:from-emerald-600 hover:to-emerald-700
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-200 shadow-sm"
          >
            {isPending ? "Confirming…" : "✓ Approve"}
          </button>
        )}

        {isClient && status === MilestoneStatus.SUBMITTED && onRequestRevision && (
          <button
            onClick={onRequestRevision}
            disabled={isPending}
            className="px-4 py-2 rounded-xl text-sm font-semibold
              text-amber-700 dark:text-amber-300
              bg-amber-50 dark:bg-amber-950/40
              border border-amber-200 dark:border-amber-800
              hover:bg-amber-100 dark:hover:bg-amber-950/60
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-200"
          >
            ↩ Request Revision
          </button>
        )}

        {isFreelancer && (status === MilestoneStatus.PENDING || status === MilestoneStatus.REVISION_REQUESTED) && onSubmit && (
          <button
            onClick={onSubmit}
            disabled={isPending}
            className="flex-1 px-4 py-2 rounded-xl text-sm font-semibold text-white
              bg-gradient-to-r from-brand-500 to-purple-600
              hover:from-brand-600 hover:to-purple-700
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-200 shadow-sm"
          >
            {isPending ? "Submitting…" : "📤 Submit Work"}
          </button>
        )}

        {(isClient || isFreelancer) &&
          (status === MilestoneStatus.SUBMITTED || status === MilestoneStatus.REVISION_REQUESTED) &&
          onRaiseDispute && (
            <button
              onClick={onRaiseDispute}
              disabled={isPending}
              className="px-4 py-2 rounded-xl text-sm font-semibold
                text-red-600 dark:text-red-400
                bg-red-50 dark:bg-red-950/40
                border border-red-200 dark:border-red-800
                hover:bg-red-100 dark:hover:bg-red-950/60
                disabled:opacity-50 disabled:cursor-not-allowed
                transition-all duration-200"
            >
              ⚡ Raise Dispute
            </button>
          )}

        {/* Disputed milestone actions */}
        {isClient && status === MilestoneStatus.DISPUTED && onApprove && (
          <button
            onClick={onApprove}
            disabled={isPending}
            className="flex-1 px-4 py-2 rounded-xl text-sm font-semibold text-white
              bg-gradient-to-r from-emerald-500 to-emerald-600
              hover:from-emerald-600 hover:to-emerald-700
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-200 shadow-sm"
          >
            {isPending ? "Confirming…" : "✓ Approve & Release"}
          </button>
        )}

        {(isClient || isFreelancer) && status === MilestoneStatus.DISPUTED && onMutualSettle && (
          <button
            onClick={onMutualSettle}
            disabled={isPending}
            className="flex-1 px-4 py-2 rounded-xl text-sm font-semibold
              text-purple-700 dark:text-purple-300
              bg-purple-50 dark:bg-purple-950/40
              border border-purple-200 dark:border-purple-800
              hover:bg-purple-100 dark:hover:bg-purple-950/60
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-200"
          >
            {isPending ? "Settling…" : "🤝 Mutual Settle"}
          </button>
        )}
      </div>

      {/* Update count info */}
      {updateCount > 0 && (
        <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
          {updateCount} revision{updateCount !== 1 ? "s" : ""} submitted
          {updateCount > 5 && " • Fee charged"}
        </p>
      )}
    </div>
  );
}
