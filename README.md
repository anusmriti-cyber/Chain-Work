# ⛓️ FREELANCER — Decentralized Freelancer Escrow Platform

![Solidity](https://img.shields.io/badge/Solidity-^0.8.20-blue?logo=solidity)
![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![License](https://img.shields.io/badge/License-MIT-green)
![Network](https://img.shields.io/badge/Network-Sepolia-purple)

> A trustless, milestone-based escrow system for freelancers and clients — powered by Ethereum smart contracts, IPFS, and a modern React frontend.

---

## 🎯 Problem Statement

Freelancing platforms charge **20–30% fees**, hold funds hostage, and offer biased dispute resolution. Clients and freelancers lack transparency over milestone approvals and payment releases.

## 💡 Solution

**FREELANCER** eliminates intermediaries by using **on-chain escrow contracts** with milestone-based fund release, automated deadlines, decentralized dispute resolution, and reputation NFTs — all at a fraction of the cost.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (Next.js 15)                │
│     RainbowKit Wallet  ·  Wagmi v2  ·  Viem            │
│     Tailwind-free CSS  ·  Dark Mode  ·  Responsive     │
├─────────────────────────────────────────────────────────┤
│                  Smart Contracts (Foundry)               │
│  EscrowFactory  ·  ProjectEscrow  ·  DisputeManager     │
│  ReputationNFT  ·  Milestone Engine  ·  Auto-Release    │
├─────────────────────────────────────────────────────────┤
│                    Storage & Services                    │
│         IPFS (Pinata)  ·  Sepolia Testnet               │
└─────────────────────────────────────────────────────────┘
```

---

## ✨ Features

### Core
- 🔐 **Milestone-Based Escrow** — Funds locked in smart contract, released per milestone
- 📄 **IPFS Project Briefs** — Project details stored on decentralized storage via Pinata
- ⏰ **Auto-Release Timer** — If client doesn't review within the deadline, funds auto-release to freelancer
- 🛡️ **Dispute Resolution** — Raise disputes, mutual settlement, or arbiter resolution
- 🏆 **Reputation NFTs** — Freelancers earn on-chain reputation badges upon project completion
- 💰 **Low Platform Fee** — Only 1.5% vs 20%+ on traditional platforms

### Frontend
- 🌗 Dark/Light mode with smooth transitions
- 📱 Fully responsive design
- 🦊 MetaMask & WalletConnect via RainbowKit
- 📊 Client & Freelancer dashboards
- 🏪 Project marketplace with search & filters

---

## 📁 Project Structure

```
FREELANCER/
├── contracts/               # Solidity smart contracts (Foundry)
│   ├── src/
│   │   ├── EscrowFactory.sol       # Factory — deploys project escrows
│   │   ├── ProjectEscrow.sol       # Core escrow with milestones
│   │   ├── DisputeManager.sol      # Dispute tracking & resolution
│   │   ├── ReputationNFT.sol       # ERC-721 reputation badges
│   │   └── interfaces/             # Contract interfaces
│   ├── script/                     # Deployment scripts
│   ├── test/                       # Contract tests
│   └── foundry.toml                # Foundry configuration
│
├── frontend/                # Next.js 15 web application
│   ├── app/                        # App router pages
│   │   ├── page.tsx                # Landing page
│   │   ├── projects/create/        # Create project form
│   │   ├── projects/[id]/          # Project detail & milestones
│   │   ├── marketplace/            # Browse all projects
│   │   └── dashboard/              # Client & Freelancer views
│   ├── components/                 # Reusable UI components
│   ├── hooks/                      # Custom React hooks (wagmi wrappers)
│   ├── lib/                        # ABIs, constants, utilities
│   └── public/                     # Static assets
│
├── subgraph/                # TheGraph subgraph (indexing)
│   └── schema.graphql              # GraphQL schema
│
└── README.md
```

---

## 🔧 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Smart Contracts** | Solidity ^0.8.20, OpenZeppelin, Foundry |
| **Frontend** | Next.js 15, React 19, TypeScript |
| **Wallet** | RainbowKit, Wagmi v2, Viem |
| **Storage** | IPFS via Pinata |
| **Styling** | Custom CSS (no Tailwind), CSS Variables |
| **Network** | Ethereum Sepolia Testnet |
| **Testing** | Foundry (Forge) |

---

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Foundry](https://book.getfoundry.sh/) (for contracts)
- [MetaMask](https://metamask.io/) browser extension
- Sepolia testnet ETH ([Faucet](https://sepoliafaucet.com/))

### 1. Clone the Repository

```bash
git clone https://github.com/anusmriti-cyber/FREELANCER.git
cd FREELANCER
```

### 2. Smart Contracts

```bash
cd contracts

# Install dependencies
forge install

# Compile
forge build

# Run tests
forge test

# Deploy to Sepolia
cp .env.example .env
# Fill in your PRIVATE_KEY and RPC_URL
forge script script/Deploy.s.sol --rpc-url $RPC_URL --broadcast --verify
```

### 3. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Fill in contract addresses and API keys (see below)

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ⚙️ Environment Variables

### Frontend (`frontend/.env.local`)

```env
NEXT_PUBLIC_ALCHEMY_KEY=your_alchemy_key
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_walletconnect_project_id
NEXT_PUBLIC_ESCROW_FACTORY_ADDRESS=0x...
NEXT_PUBLIC_DISPUTE_MANAGER_ADDRESS=0x...
NEXT_PUBLIC_REPUTATION_NFT_ADDRESS=0x...
NEXT_PUBLIC_CHAIN_ID=11155111
NEXT_PUBLIC_PINATA_API_KEY=your_pinata_api_key
NEXT_PUBLIC_PINATA_SECRET=your_pinata_secret
NEXT_PUBLIC_PINATA_GATEWAY=https://gateway.pinata.cloud/ipfs
```

### Contracts (`contracts/.env`)

```env
PRIVATE_KEY=your_private_key
RPC_URL=https://eth-sepolia.g.alchemy.com/v2/your_key
ETHERSCAN_API_KEY=your_etherscan_key
```

---

## 📜 Smart Contract Addresses (Sepolia)

| Contract | Address |
|----------|---------|
| **EscrowFactory** | `0xdd9fb69a4c5b22618946fc99c2cee97a86940797` |
| **DisputeManager** | `0xac51576fc129b93e59a52ed9e74bf29c6f8ad9ad` |
| **ReputationNFT** | `0xda7577225e55ddb82d44a8ac55be5d10bd21a1db` |

---

## 🔄 How It Works

### Project Lifecycle

```mermaid
graph TD
    A[Client Creates Project] -->|Locks ETH in Escrow| B[Project Listed on Marketplace]
    B -->|Freelancer Accepts| C[Project Active]
    C -->|Freelancer Submits Work| D[Milestone Submitted]
    D -->|Client Approves| E[Funds Released to Freelancer]
    D -->|Client Requests Revision| F[Revision Requested]
    F -->|Freelancer Resubmits| D
    D -->|Review Deadline Passes| G[Auto-Released to Freelancer]
    D -->|Either Party Disputes| H[Disputed]
    H -->|Mutual Settlement| I[Funds Split by Agreement]
    H -->|Arbiter Resolution| J[Funds Split by Arbiter]
    E -->|All Milestones Done| K[🏆 Reputation NFT Minted]
```

### Milestone States

| Status | Description |
|--------|-------------|
| `PENDING` | Awaiting freelancer submission |
| `SUBMITTED` | Work submitted, awaiting client review |
| `APPROVED` | Client approved, funds released |
| `REVISION_REQUESTED` | Client requested changes |
| `DISPUTED` | Under dispute resolution |
| `AUTO_APPROVED` | Auto-released after review deadline |

---

## 🖼️ Screenshots

### Landing Page
> Modern, gradient-rich hero section with animated statistics

### Marketplace
> Browse open projects with budget, milestone count, and status badges

### Project Details
> Full milestone breakdown with approve, submit, and dispute actions

### Client Dashboard
> Track all created projects, funds locked, and milestone progress

### Freelancer Dashboard
> View accepted jobs, submit work, and track earnings

---

## 🛡️ Security Features

- **ReentrancyGuard** on all fund-releasing functions
- **Access control** modifiers (`onlyClient`, `onlyFreelancer`, `onlyArbiter`)
- **SafeERC20** for token transfers
- **Immutable milestone amounts** set at project creation
- **Review deadline enforcement** prevents indefinite fund locking
- **5% arbitration fee** on disputes deters frivolous claims

---

## 🗺️ Roadmap

- [x] Core escrow smart contracts
- [x] Milestone-based fund release
- [x] Dispute resolution system
- [x] Reputation NFT minting
- [x] IPFS integration for project briefs
- [x] Modern frontend with dark mode
- [x] Client & Freelancer dashboards
- [ ] ERC-20 token support (USDC, DAI)
- [ ] TheGraph subgraph indexing
- [ ] Gelato automation for auto-release
- [ ] Multi-chain deployment (Polygon, Arbitrum)
- [ ] Mobile-responsive PWA
- [ ] Freelancer profiles & portfolio

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 👤 Author

**Anusmriti Saha**
- GitHub: [@anusmriti-cyber](https://github.com/anusmriti-cyber)

---

<p align="center">
  Built with ❤️ using Solidity, Next.js & Ethereum
</p>
