"use client";

import { useState } from "react";
import { useIPFS } from "@/hooks/useIPFS";
import { useRaiseDispute } from "@/hooks/useEscrow";

interface DisputeModalProps {
  isOpen: boolean;
  onClose: () => void;
  escrowAddress: `0x${string}`;
  milestoneId: number;
}

export default function DisputeModal({ isOpen, onClose, escrowAddress, milestoneId }: DisputeModalProps) {
  const [reason, setReason] = useState("");
  const { uploadJSON, isUploading } = useIPFS();
  const { raiseDispute, isPending, isConfirming, isSuccess } = useRaiseDispute();

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!reason.trim()) return;
    try {
      const cid = await uploadJSON({ reason, milestoneId, timestamp: Date.now() });
      raiseDispute(escrowAddress, BigInt(milestoneId), cid);
    } catch { /* handled */ }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white dark:bg-surface-dark-secondary rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 animate-slide-up">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Raise Dispute</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Milestone #{milestoneId + 1}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-surface-dark-tertiary transition-colors">
            <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-4">
          {isSuccess ? (
            <div className="text-center py-6 space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                <svg className="w-8 h-8 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="font-semibold text-slate-800 dark:text-white">Dispute Raised</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">An arbiter will review your case.</p>
              <button onClick={onClose} className="mt-2 px-6 py-2 rounded-xl bg-brand-500 text-white font-medium hover:bg-brand-600 transition-colors">Close</button>
            </div>
          ) : (
            <>
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                <p className="text-xs text-amber-700 dark:text-amber-400">⚠️ Disputes incur a 5% arbitration fee on the losing party. Try to resolve issues directly first.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Reason for Dispute</label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Describe why you are raising this dispute..."
                  rows={4}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-surface-dark p-3 text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent resize-none"
                />
              </div>
              <button
                onClick={handleSubmit}
                disabled={!reason.trim() || isUploading || isPending || isConfirming}
                className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                {isUploading ? "Uploading to IPFS..." : isPending ? "Confirm in Wallet..." : isConfirming ? "Confirming..." : "Submit Dispute"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
