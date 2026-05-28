"use client";

import { useState } from "react";
import { parseEther } from "viem";
import { useAccount } from "wagmi";
import { useCreateProject } from "@/hooks/useEscrow";
import { useIPFS } from "@/hooks/useIPFS";
import FileUpload from "@/components/FileUpload";

interface MilestoneInput {
  description: string;
  percentage: number;
}

export default function CreateProjectPage() {
  const { address, isConnected } = useAccount();
  const { createProject, isPending, isConfirming, isSuccess, hash, error } = useCreateProject();
  const { uploadJSON, isUploading } = useIPFS();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [briefCid, setBriefCid] = useState("");
  const [amount, setAmount] = useState("");
  const [reviewDays, setReviewDays] = useState("3");
  const [milestones, setMilestones] = useState<MilestoneInput[]>([
    { description: "Initial deliverable", percentage: 50 },
    { description: "Final deliverable", percentage: 50 },
  ]);
  const [formError, setFormError] = useState("");

  const totalPercentage = milestones.reduce((s, m) => s + m.percentage, 0);

  const addMilestone = () => {
    setMilestones([...milestones, { description: "", percentage: 0 }]);
  };

  const removeMilestone = (i: number) => {
    if (milestones.length <= 1) return;
    setMilestones(milestones.filter((_, idx) => idx !== i));
  };

  const updateMilestone = (i: number, field: keyof MilestoneInput, value: string | number) => {
    const updated = [...milestones];
    if (field === "percentage") updated[i][field] = Number(value);
    else updated[i][field] = value as string;
    setMilestones(updated);
  };

  const handleSubmit = async () => {
    setFormError("");

    if (!isConnected) { setFormError("Connect your wallet first"); return; }
    if (!title.trim()) { setFormError("Title is required"); return; }
    if (!amount || parseFloat(amount) <= 0) { setFormError("Enter a valid ETH amount"); return; }
    if (totalPercentage !== 100) { setFormError("Milestone percentages must sum to 100%"); return; }
    if (milestones.some((m) => m.percentage <= 0)) { setFormError("All milestones need a percentage > 0"); return; }

    try {
      // Upload project metadata to IPFS
      let ipfsHash = briefCid;
      if (!ipfsHash) {
        ipfsHash = await uploadJSON({ title, description, milestones: milestones.map((m) => m.description) });
      }

      const projectId = BigInt(Date.now());
      const ethAmount = parseEther(amount);
      const percentages = milestones.map((m) => BigInt(m.percentage * 100)); // Convert to basis points
      const reviewWindow = BigInt(parseInt(reviewDays) * 86400);

      // Save to localStorage for quick retrieval without RPC event logs
      const savedIds = JSON.parse(localStorage.getItem("chainwork_projects") || "[]");
      if (!savedIds.includes(Number(projectId))) {
        localStorage.setItem("chainwork_projects", JSON.stringify([Number(projectId), ...savedIds]));
      }

      createProject(
        projectId,
        "0x0000000000000000000000000000000000000000" as `0x${string}`,
        ethAmount,
        ipfsHash,
        percentages,
        reviewWindow,
        ethAmount
      );
    } catch {
      setFormError("Transaction failed");
    }
  };

  if (isSuccess) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="card p-12">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
            <svg className="w-10 h-10 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Project Created!</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6">Your escrow contract has been deployed.</p>
          {hash && (
            <a href={`https://sepolia.etherscan.io/tx/${hash}`} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-500 hover:text-brand-600 font-mono break-all">
              View Transaction ↗
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Create Project</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">Define milestones and deposit ETH into escrow</p>
      </div>

      <div className="space-y-8">
        {/* Title & Description */}
        <div className="card space-y-5">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-brand-100 dark:bg-brand-900/40 text-brand-600 dark:text-brand-400 flex items-center justify-center text-xs font-bold">1</span>
            Project Details
          </h2>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Smart Contract Audit" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the project scope..." rows={4} className="input-field resize-none" />
          </div>
          <FileUpload onUploaded={setBriefCid} label="Project Brief (optional)" />
        </div>

        {/* Milestones */}
        <div className="card space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-brand-100 dark:bg-brand-900/40 text-brand-600 dark:text-brand-400 flex items-center justify-center text-xs font-bold">2</span>
              Milestones
            </h2>
            <span className={`text-sm font-semibold ${totalPercentage === 100 ? "text-emerald-600" : "text-red-500"}`}>
              {totalPercentage}% / 100%
            </span>
          </div>

          {milestones.map((m, i) => (
            <div key={i} className="flex gap-3 items-start p-4 rounded-xl bg-slate-50 dark:bg-surface-dark border border-slate-200 dark:border-slate-700">
              <div className="w-8 h-8 rounded-lg bg-white dark:bg-surface-dark-secondary border border-slate-200 dark:border-slate-600 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-400 shrink-0 mt-1">
                {i + 1}
              </div>
              <div className="flex-1 space-y-2">
                <input type="text" value={m.description} onChange={(e) => updateMilestone(i, "description", e.target.value)} placeholder="Milestone description" className="input-field text-sm py-2" />
                <div className="flex items-center gap-2">
                  <input type="number" min={1} max={100} value={m.percentage} onChange={(e) => updateMilestone(i, "percentage", e.target.value)} className="input-field text-sm py-2 w-24" />
                  <span className="text-sm text-slate-500">%</span>
                </div>
              </div>
              {milestones.length > 1 && (
                <button onClick={() => removeMilestone(i)} className="p-2 rounded-lg text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors mt-1">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              )}
            </div>
          ))}

          <button onClick={addMilestone} className="w-full py-2.5 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 text-sm font-medium text-slate-500 dark:text-slate-400 hover:border-brand-400 hover:text-brand-500 transition-colors">
            + Add Milestone
          </button>
        </div>

        {/* Payment */}
        <div className="card space-y-5">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-brand-100 dark:bg-brand-900/40 text-brand-600 dark:text-brand-400 flex items-center justify-center text-xs font-bold">3</span>
            Payment
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Total Deposit (ETH)</label>
              <input type="number" step="0.001" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.1" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Review Window (days)</label>
              <input type="number" min="1" max="30" value={reviewDays} onChange={(e) => setReviewDays(e.target.value)} className="input-field" />
            </div>
          </div>
        </div>

        {/* Submit */}
        {formError && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-sm text-red-600 dark:text-red-400">
            {formError}
          </div>
        )}
        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-sm text-red-600 dark:text-red-400">
            Transaction error: {error.message?.slice(0, 100)}
          </div>
        )}

        <button onClick={handleSubmit} disabled={isPending || isConfirming || isUploading} className="btn-primary w-full text-center">
          {isUploading ? "Uploading to IPFS..." : isPending ? "Confirm in Wallet..." : isConfirming ? "Confirming on Chain..." : "Create Project & Deposit ETH"}
        </button>
      </div>
    </div>
  );
}
