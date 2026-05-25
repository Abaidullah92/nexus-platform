# 🔷 Nexus Platform

> A full-featured investment & entrepreneurship platform with real authentication, meeting scheduling, video calls, document management, and payment tracking.

![Nexus Platform](https://img.shields.io/badge/React-19-blue?logo=react) ![Vite](https://img.shields.io/badge/Vite-6-purple?logo=vite) ![Tailwind](https://img.shields.io/badge/Tailwind-4-teal?logo=tailwindcss) ![Clerk](https://img.shields.io/badge/Auth-Clerk-orange?logo=clerk) ![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔐 Real Auth | Email + password sign up/login with email verification |
| 🌐 Google Login | Sign in with Google (one click) |
| 📊 Dashboard | Role-aware stats, charts, and quick actions |
| 📅 Calendar | Schedule and manage meetings |
| 🎥 Video Call | WebRTC-style video call UI |
| 📄 Documents | Upload, preview, and e-sign documents |
| 💳 Payments | Wallet, transactions, and deal funding |
| ⚙️ Settings | Profile, 2FA toggle, dark/light mode |

---

## 🖥️ Screenshots

> Login with real email verification powered by Clerk

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) v18 or higher
- npm (comes with Node.js)

### Installation

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/nexus-platform.git
cd nexus-platform

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Add your Clerk Publishable Key to .env

# 4. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Environment Variables

Create a `.env` file in the root directory:

```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
```

Get your key from [Clerk Dashboard](https://dashboard.clerk.com) → Your App → API Keys.

---

## 📁 Project Structure

```
nexus-platform/
├── public/
│   └── logo.svg              # App logo
├── src/
│   ├── App.tsx               # Root component + routing
│   ├── main.tsx              # Entry point
│   ├── index.css             # Global styles + dark/light theme
│   ├── components/
│   │   ├── Layout.tsx        # Sidebar + header
│   │   └── ui/               # 40+ reusable UI components (shadcn)
│   ├── contexts/
│   │   └── AuthContext.tsx   # Auth context (role management)
│   ├── lib/
│   │   ├── mock-data.ts      # Demo data
│   │   ├── theme.tsx         # Dark mode provider
│   │   └── utils.ts          # Utility functions
│   └── pages/
│       ├── Login.tsx         # Login page (legacy)
│       ├── Dashboard.tsx     # Main dashboard
│       ├── CalendarPage.tsx  # Meeting calendar
│       ├── VideoCall.tsx     # Video call UI
│       ├── Documents.tsx     # Document chamber
│       ├── Payments.tsx      # Payment system
│       └── Settings.tsx      # User settings
├── .env                      # Environment variables (not committed)
├── .env.example              # Environment variable template
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| Framework | React 19 + Vite 6 |
| Language | TypeScript 5.9 |
| Styling | Tailwind CSS v4 |
| Auth | Clerk |
| UI Components | shadcn/ui + Radix UI |
| Routing | Wouter |
| Charts | Recharts |
| Animations | Framer Motion |
| Forms | React Hook Form + Zod |
| State | TanStack Query |
| Notifications | Sonner |

---

## 🌍 Deployment

### Vercel (Recommended)

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) and import the repo
3. Add environment variable: `VITE_CLERK_PUBLISHABLE_KEY`
4. Click **Deploy** ✅

### Netlify

1. Push to GitHub
2. Connect repo on [netlify.com](https://netlify.com)
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add environment variable: `VITE_CLERK_PUBLISHABLE_KEY`

---

## 📜 Scripts

```bash
npm run dev      # Start development server (localhost:3000)
npm run build    # Build for production
npm run preview  # Preview production build locally
```

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit changes: `git commit -m 'Add my feature'`
4. Push: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — free to use for personal and commercial projects.

---

<p align="center">Built with ❤️ using React + Clerk + Tailwind CSS</p>
