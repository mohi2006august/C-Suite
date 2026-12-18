# The C-Suite — Inter-College Business Simulation Event

Organised by **GWD | VJIT**.

## About the Event

**The C-Suite** is a two-day inter-college business simulation competition where students step into executive C-suite roles (`CEO`, `CFO`, `CTO`, `COO`) and experience what it takes to run a company firsthand.

- **Teams of Four:** Each four-student team represents a competing electric-vehicle company inside a live simulated business environment.
- **Six Core Decisions:** Teams manage strategic calls across **Finance, Marketing, Production, Pricing, Sales, and Resource Management** under shifting market conditions and competitor moves.
- **Market Shocks & Auctions:** Across six business quarters spanning Day 1 and Day 2, teams react to supply shortages, rate hikes, demand surges, and live auditorium auctions.
- **Founders & Industry Exposure:** Features guest sessions, interactive Q&A floors, and panel discussions with startup founders and industry professionals.
- **Evaluation & Prizes:** Concludes with deterministic 100-point company evaluation (`Share Price 35 · Profit 25 · Sales 15 · Reputation 15 · Financial Health 10`), winner announcements, and prize distribution.

---

## 1. Web Platform & Backend Architecture

- **Frontend**: Next.js 15 App Router, React 19, TypeScript, Tailwind CSS, React Hook Form + Zod, Three.js (`@react-three/fiber`).
- **Backend**: Next.js Route Handlers (`app/api/**`) powered strictly by **Firebase Admin SDK** (`firebase-admin`) for Cloud Firestore, Firebase Auth token verification, and private Firebase Cloud Storage.
- **Database Collections**:
  - `participants` — Individual participant registrations (`registrationId`, normalized email/phone/roll, `teamId`, `trackingTokenHash`, `registrationStatus`).
  - `teams` — Four-member teams (`teamCode`, `leaderId`, `memberIds`, `memberCount`, `maximumMembers: 4`, `teamStatus`).
  - `payments` — Payment proofs & verification records (`amount: 299`, `transactionReference`, `screenshotStoragePath`, `paymentStatus`, `verifiedBy`, `rejectionReason`).
  - `admins` — Authorised organiser accounts (`uid`, `name`, `email`, `role`).
  - `auditLogs` — Immutable log of admin approvals, rejections, resubmission requests, and config updates.
  - `eventConfig/current` — Organiser-editable event and UPI payment configuration (`upiId`, `upiRecipientName`, `registrationFee`, `paymentInstructions`, `registrationEnabled`).
  - Internal server-only collections: `counters`, `uniqueKeys`, `trackingTokens`, `rateLimits`.

## 2. Firebase Project Setup

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com).
2. Enable **Authentication** (Email/Password sign-in provider).
3. Create **Cloud Firestore** database (Production mode).
4. Enable **Firebase Storage**.
5. Copy `.env.example` to `.env.local` and fill in:
   - Web SDK keys (`NEXT_PUBLIC_FIREBASE_*`) from **Project Settings → General → Your apps**.
   - Service Account keys (`FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`) from **Project Settings → Service Accounts → Generate new private key**.
   - Never expose `FIREBASE_CLIENT_EMAIL` or `FIREBASE_PRIVATE_KEY` to the browser.

6. Deploy Firestore rules, indexes, and Storage rules:
   ```bash
   npx firebase-tools login
   npx firebase-tools use <your-project-id>
   npx firebase-tools deploy --only firestore:rules,firestore:indexes,storage
   ```

## 3. Provisioning Authorised Admins

Public admin registration is disabled. Create an authorised organiser admin using the trusted server script:

```bash
node scripts/provision-admin.mjs admin@vjit.ac.in "StrongPassword123!" "Organiser Lead" superadmin
```

*(Ensure `.env.local` variables are loaded in your shell, or prefix them when running the script.)*

## 4. Configuring Official UPI Details

By default, `eventConfig/current` starts with the placeholder `YOUR_OFFICIAL_UPI_ID` and recipient `GWD VJIT` (`₹299`).

1. Sign in at `/admin/login`.
2. Open the **UPI & Event Config** tab in `/admin`.
3. Enter your official VPA (`upiId`), recipient name (`upiRecipientName`), fee (`299`), and instructions, then click **Save Config & Regenerate QR**.

## 5. Local Testing Instructions

### Automated Test Suite (Scenarios 1–21)

```bash
npm test
npm run typecheck
```

### Local Firebase Emulators + Next.js Dev Server

1. Copy `.env.example` to `.env.local` and uncomment the emulator lines:
   ```env
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-csuite
   FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
   FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
   FIREBASE_STORAGE_EMULATOR_HOST=127.0.0.1:9199
   ```
   *(Also add `NEXT_PUBLIC_FIREBASE_API_KEY=demo-api-key` and `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=demo-csuite.firebaseapp.com` plus `NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099` for local admin login testing.)*
2. Start Firebase Emulators:
   ```bash
   npx firebase-tools emulators:start --project demo-csuite
   ```
3. In another terminal, provision a local admin user against the Auth/Firestore emulators and run Next.js:
   ```bash
   npm run dev
   ```

## 6. Vercel Deployment Instructions

1. Push the repository to GitHub/GitLab/Bitbucket and import it into [Vercel](https://vercel.com).
2. Add all environment variables from `.env.example` (excluding emulator host variables) in **Vercel → Project Settings → Environment Variables**.
   - Note: For `FIREBASE_PRIVATE_KEY`, paste the full PEM string (newlines or `\n` escaped are both handled automatically).
3. Ensure Firestore rules, indexes, and Storage rules are deployed to your production Firebase project (`npx firebase-tools deploy --only firestore:rules,firestore:indexes,storage`).
4. Deploy on Vercel (`npm run build`).
5. Provision at least one production admin via `scripts/provision-admin.mjs`, sign in at `/admin/login`, and configure the official UPI ID before opening registration.
