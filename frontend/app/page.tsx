"use client";

import Link from "next/link";
import WalletConnect from "@/components/WalletConnect";

const FEATURES = [
  {
    icon: "🔒",
    title: "Trustless Escrow",
    desc: "Funds locked in smart contracts. Released only when milestones are approved.",
  },
  {
    icon: "📊",
    title: "Milestone Payments",
    desc: "Break projects into milestones. Pay progressively as work completes.",
  },
  {
    icon: "⚡",
    title: "Auto-Release",
    desc: "Gelato automation releases funds if clients don't review in time.",
  },
  {
    icon: "🛡️",
    title: "Dispute Resolution",
    desc: "On-chain arbitration with 5% fee on losing party. Fair and transparent.",
  },
  {
    icon: "🏆",
    title: "Reputation NFTs",
    desc: "Freelancers earn soulbound NFTs for completed projects.",
  },
  {
    icon: "💎",
    title: "Multi-Token",
    desc: "Pay with ETH or any ERC-20 token. Flexible for any project.",
  },
];

const STATS = [
  { label: "Platform Fee", value: "1.5%" },
  { label: "Network", value: "Sepolia" },
  { label: "Dispute Fee", value: "5%" },
  { label: "Auto-Release", value: "Enabled" },
];

export default function Home() {
  return (
    <div className="relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-400/10 dark:bg-brand-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-400/10 dark:bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32">
        <div className="text-center max-w-4xl mx-auto animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 dark:bg-brand-950/50 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300 text-sm font-medium mb-8">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Live on Sepolia Testnet
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6">
            <span className="text-slate-900 dark:text-white">Freelance with </span>
            <span className="gradient-text">On-Chain Trust</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            ChainWork is a decentralized escrow platform for freelancers and clients.
            Milestone-based payments, automated releases, and transparent dispute resolution — all powered by Ethereum smart contracts.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <WalletConnect />
            <Link href="/projects" className="btn-secondary flex items-center gap-2">
              Browse Projects
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
            {STATS.map((stat) => (
              <div key={stat.label} className="glass-card px-4 py-3 text-center">
                <p className="text-xl font-bold text-brand-600 dark:text-brand-400">{stat.value}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">How It Works</h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
            Three simple steps to trustless freelance payments
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-20">
          {[
            { step: "01", title: "Create & Deposit", desc: "Client creates a project, defines milestones, and deposits ETH into the smart contract escrow." },
            { step: "02", title: "Work & Submit", desc: "Freelancer accepts, works on milestones, and submits deliverables with IPFS-hosted proof." },
            { step: "03", title: "Approve & Release", desc: "Client reviews and approves. Funds release automatically. Disputes go to arbitration." },
          ].map((item) => (
            <div key={item.step} className="card relative group">
              <div className="absolute -top-4 -left-2 text-6xl font-black text-brand-100 dark:text-brand-900/30 select-none group-hover:text-brand-200 dark:group-hover:text-brand-800/40 transition-colors">
                {item.step}
              </div>
              <div className="relative pt-6">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-200 dark:border-slate-800">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">Built for Web3 Freelancers</h2>
          <p className="text-slate-600 dark:text-slate-400">Everything you need for secure, transparent freelance work</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <div key={f.title} className="card group hover:border-brand-200 dark:hover:border-brand-800">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-slate-800 dark:text-white mb-1.5">{f.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="glass-card p-12 text-center bg-gradient-to-br from-brand-50 to-purple-50 dark:from-brand-950/30 dark:to-purple-950/30">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Ready to Get Started?</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-8 max-w-lg mx-auto">
            Connect your wallet and start creating or accepting projects on ChainWork.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/projects/create" className="btn-primary">
              Create a Project
            </Link>
            <Link href="/projects" className="btn-secondary">
              Find Work
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
