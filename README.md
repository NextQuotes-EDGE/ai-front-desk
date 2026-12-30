# AI Front Desk

AI Front Desk is a voice-receptionist and digital-concierge experience for hospitality and service businesses.

## Live Demo

[Open AI Front Desk](https://ai-front-desk-ochre-kappa.vercel.app/)

## Product Overview

The product experience presents an AI receptionist that can answer calls, handle booking and appointment requests, answer common questions, support multilingual conversations, and escalate requests to a human team. The landing page also demonstrates live-call operations, analytics, business configuration, and subscription plans.

This repository contains the marketing site and an authenticated operations-dashboard UI. The dashboard data layer currently uses typed mock data with simulated latency; live telephony and backend integrations are not implemented in this repository yet.

## Tech Stack

- Next.js 16 (App Router) and React 19
- TypeScript
- Tailwind CSS 4
- shadcn/ui and Base UI
- TanStack Query and Zustand
- React Hook Form and Zod
- Recharts and React Flow
- Lucide React and Sonner

## Getting Started

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — start the local development server
- `npm run build` — create a production build
- `npm run start` — serve the production build
- `npm run lint` — run ESLint

## Project Structure

- `src/app/page.tsx` — public marketing landing page
- `src/app/(app)/` — authenticated operations dashboard routes
- `src/components/` — shared UI and dashboard components
- `src/services/` — typed data-service layer (currently backed by mock data)
- `src/lib/mock-data.ts` and `src/lib/mock-analytics.ts` — demo data
