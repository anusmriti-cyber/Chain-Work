"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";

export default function WalletConnect() {
  return (
    <ConnectButton.Custom>
      {({
        account,
        chain,
        openAccountModal,
        openChainModal,
        openConnectModal,
        mounted,
      }) => {
        const ready = mounted;
        const connected = ready && account && chain;

        return (
          <div
            {...(!ready && {
              "aria-hidden": true,
              style: {
                opacity: 0,
                pointerEvents: "none",
                userSelect: "none",
              },
            })}
          >
            {(() => {
              if (!connected) {
                return (
                  <button
                    onClick={openConnectModal}
                    className="relative group px-6 py-2.5 rounded-xl font-semibold text-white
                      bg-gradient-to-r from-brand-500 to-purple-600
                      hover:from-brand-600 hover:to-purple-700
                      shadow-lg shadow-brand-500/25 hover:shadow-brand-500/40
                      transition-all duration-300 hover:scale-105
                      focus:outline-none focus:ring-2 focus:ring-brand-400 focus:ring-offset-2
                      dark:focus:ring-offset-surface-dark"
                  >
                    <span className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      Connect Wallet
                    </span>
                  </button>
                );
              }

              if (chain.unsupported) {
                return (
                  <button
                    onClick={openChainModal}
                    className="px-5 py-2.5 rounded-xl font-semibold text-white bg-red-500 hover:bg-red-600
                      transition-all duration-300"
                  >
                    Wrong Network
                  </button>
                );
              }

              return (
                <div className="flex items-center gap-2">
                  <button
                    onClick={openChainModal}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium
                      bg-slate-100 dark:bg-surface-dark-secondary text-slate-700 dark:text-slate-300
                      hover:bg-slate-200 dark:hover:bg-surface-dark-tertiary
                      transition-all duration-200 border border-slate-200 dark:border-slate-700"
                  >
                    {chain.hasIcon && chain.iconUrl && (
                      <img
                        alt={chain.name ?? "Chain"}
                        src={chain.iconUrl}
                        className="w-4 h-4 rounded-full"
                      />
                    )}
                    <span className="hidden sm:inline">{chain.name}</span>
                  </button>

                  <button
                    onClick={openAccountModal}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
                      bg-gradient-to-r from-brand-50 to-purple-50
                      dark:from-brand-950/50 dark:to-purple-950/50
                      text-brand-700 dark:text-brand-300
                      border border-brand-200 dark:border-brand-800
                      hover:border-brand-300 dark:hover:border-brand-700
                      transition-all duration-200"
                  >
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="font-mono text-xs">
                      {account.displayName}
                    </span>
                    {account.displayBalance && (
                      <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400">
                        ({account.displayBalance})
                      </span>
                    )}
                  </button>
                </div>
              );
            })()}
          </div>
        );
      }}
    </ConnectButton.Custom>
  );
}
