# KaamSetu - Indian Freelance Infrastructure & Direct Work Platform

KaamSetu is a modern freelance marketplace built specifically for the Indian ecosystem, featuring **verifiable KaamScore™ reputation**, **SmartBid™ transparent reverse auctions**, **Project Vault™ nodal milestone payments**, **direct work execution (no bidding)**, and an **admin compliance console**.

---

## 🚀 Quick Start Guide (Running on Your Local System)

### Prerequisites
- **Node.js**: v18.0.0 or later (Recommended: Node 20 LTS)
- **Package Manager**: npm, yarn, pnpm, or bun

### 1. Project Directory
Navigate into the project directory:
```bash
cd kaamsetu
```

### 2. Install Dependencies
Install all project dependencies using npm:
```bash
npm install
```

### 3. Environment Setup
Copy the example environment variables:
```bash
cp .env.example .env
```
*(No external API keys required to test the core marketplace and mock data).*

### 4. Start the Development Server
```bash
npm run dev
```
Open your browser at:
```
http://localhost:3000
```
(or whichever port Vite displays in your terminal).

### 5. Build for Production
To create an optimized production build:
```bash
npm run build
```
To preview the production build locally:
```bash
npm run preview
```

---

## 🛠️ Tech Stack
- **Framework**: React 19 + TypeScript
- **Bundler & Dev Server**: Vite
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons**: Lucide React
- **Typography**: Plus Jakarta Sans & JetBrains Mono

---

## 🌟 Key Application Features
- **Public vs. Authenticated Workspaces**: Unlocks the 28-category Solutions mega-menu, Find Work, and role-specific dashboards upon sign-in.
- **Role Switching**: Seamlessly toggle between **Freelancer (Aarav Sharma)**, **Client (Priya Patel)**, and **Admin (Vikram Singhania)**.
- **Admin Portal**: Accessible via the discrete top-right header link for dispute arbitration, KYC dossier inspection, and transaction ledger exports.
- **Visual Project Timeline**: Milestone progress tracker with Project Vault balance breakdown and deadline tracking.
- **Direct Work Orders**: Instant task claiming, staging URL submission, and client vault payout release without bidding wars.
- **Project Messenger & File Previewer**: Real-time project chat supporting documents, PDFs, code snippets, and image previews directly within the conversation.
