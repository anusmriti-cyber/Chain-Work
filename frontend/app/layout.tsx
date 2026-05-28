import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "ChainWork — Decentralized Freelance Escrow",
  description: "Trustless milestone-based payments for freelancers and clients on Ethereum. Secure escrow, dispute resolution, and reputation NFTs.",
  keywords: ["freelance", "escrow", "ethereum", "blockchain", "web3", "milestone"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-white dark:bg-surface-dark antialiased">
        <Providers>
          <Navbar />
          <main className="min-h-[calc(100vh-4rem)]">{children}</main>
          <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-surface-dark-secondary">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center">
                    <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">ChainWork</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-500">
                  Deployed on Sepolia · Smart Contract Escrow · © 2026
                </p>
                <div className="flex items-center gap-4">
                  <a href="https://sepolia.etherscan.io/address/0xdd9fb69a4c5b22618946fc99c2cee97a86940797" target="_blank" rel="noopener noreferrer" className="text-xs text-brand-500 hover:text-brand-600 transition-colors">
                    View on Etherscan ↗
                  </a>
                </div>
              </div>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
