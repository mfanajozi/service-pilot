# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Service Pilot** is a white-label, multi-tenant field service management SaaS platform. It enables service businesses (e.g., plumbers, electricians, HVAC technicians) to manage bookings, dispatch technicians, handle quotations, track payments, and communicate with customers — all under their own brand.

## Commands

```bash
npm run dev          # Start dev server (http://localhost:3000)
npm run build        # Production build
npm run lint         # ESLint
npm run db:push      # Push schema changes to Neon (drizzle-kit push)
npm run db:studio    # Open Drizzle Studio (visual DB browser)
npm run db:seed      # Seed the database (run once to create super-admin)
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16 + TypeScript + Tailwind CSS v4 + PWA |
| Database ORM | Drizzle ORM + `@neondatabase/serverless` |
| Database | PostgreSQL via Neon.tech |
| Auth | NextAuth v5 (beta) — credentials provider |
| Storage | `public/media/` (MVP) |
| Maps | Mapbox |
| Payments | PayFast, Ozow |
| Deployment | Vercel |

The `skills-lock.json` registers the `neon` and `neon-postgres` Claude Code skills — use `/neon` and `/neon-postgres` for database provisioning and schema tasks.

## Key Files

- `db/schema.ts` — Drizzle schema (tenants, users). Add new tables here, then run `db:push`.
- `db/index.ts` — Neon HTTP client + Drizzle instance (`import { db } from "@/db"`).
- `db/seed.ts` — Seeds the super-admin tenant and user. **Run once only.**
- `drizzle.config.ts` — Drizzle Kit config (reads `DATABASE_URL` from `.env.local`).
- `app/globals.css` — Tailwind v4 `@theme` block with all brand colour tokens.
- `public/media/` — Logo and favicon live here (copied from `prd-files/` at setup).

## Environment Variables

`.env.local` (never committed):
```
DATABASE_URL=<neon connection string>   # server-side only — never NEXT_PUBLIC_
```

The legacy `NEXT_PUBLIC_DATABASE_URL` in `.env` is intentionally **not used** — it would expose the DB URL to the browser.

## Brand Tokens (Tailwind v4)

Defined in `app/globals.css` `@theme {}` — use as Tailwind classes (`bg-navy`, `text-teal`, etc.) or CSS vars:

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-navy` / `--color-primary` | `#0B1F33` | Main headers, primary buttons, footer |
| `--color-teal` / `--color-secondary` | `#00848B` | Secondary CTAs, active states, status badges |
| `--color-amber` / `--color-accent` | `#F59E0B` | Primary CTAs (Book Now, Assign Job), alerts |
| `--color-green` / `--color-success` | `#10B981` | Job completion, payment received |
| `--color-slate` / `--color-foreground` | `#1E293B` | Body text, form labels |
| `--color-gray-50` / `--color-surface` | `#F8FAFC` | Sidebar backgrounds, table striping |
| `--color-steel` / `--color-muted` | `#94A3B8` | Placeholder text, disabled, secondary labels |

**Fonts:** `--font-space-grotesk` (headings, 500/600/700) · `--font-inter` (body, 400/500/600).  
**Gradient:** `linear-gradient(135deg, #0B1F33 0%, #00848B 100%)` — hero sections and login screen.

## Multi-Tenancy Architecture

The platform uses a **multi-tenant PostgreSQL schema design** where each tenant (service business) is isolated. Key design constraints:

- Every tenant has configurable branding: company name, logo, colors, email/SMS templates, and custom domain mapping
- No Service Pilot branding visible in customer-facing UI by default (optional "powered by" toggle)
- Subscription tiers control: user count, storage limit, SMS/WhatsApp credit access, and feature access level

## User Roles

Four distinct roles with different access levels and interfaces:

1. **Super Admin** — Service Pilot platform owner; manages tenants, billing, global settings
2. **Tenant Admin** — Service business owner; full access to their tenant's dashboard, settings, staff, and reports
3. **Technician** — Field worker; mobile PWA-first interface for viewing assigned jobs, updating status, uploading photos/signatures
4. **Customer** — End customer of the service business; booking portal and job status tracking

## Core Domain Entities

- **Booking** — created by customers, tied to a service type and address with GPS verification
- **Job** — assigned to a technician from a booking; has status lifecycle (assigned → in progress → completed)
- **Quote** — generated from a job; customer-approvable; triggers payment on approval
- **Invoice/Payment** — linked to job completion; tracks payment status via PayFast/Ozow
- **Technician Schedule** — drag-and-drop calendar for dispatchers

## File Naming Convention

All uploaded media must follow this strict format:

```
JOBID_TYPE_DATE_TIMESTAMP.extension
```

Examples: `JOB-0001_BEFORE_20260123_093000.jpg`, `JOB-0001_SIGNATURE_20260123.png`

Allowed types: JPG, PNG, WEBP (images), PDF, DOCX, XLSX (documents). **No videos in MVP.**

## Notification System

- **Included by default:** Email notifications (unlimited)
- **Paid add-ons:** SMS bundles and WhatsApp bundles (per 1000 messages)
- Notification triggers: booking confirmation, quote sent, quote approved, job assigned, job completed, payment reminders

## Geolocation & Safety

On customer booking, the system captures GPS coordinates and compares them against the entered address. Deviation data is visible to **Admins only** (not customers) for technician safety and fraud prevention.

## MVP Scope

The first version must deliver:
1. Multi-tenant setup with branding configuration
2. Booking system with geolocation capture
3. Admin dashboard
4. Technician PWA (mobile-first)
5. Job management with media uploads
6. Quotations
7. Payment tracking
8. Basic CRM
9. Email notifications only

## PRD Reference

The full Product Requirements Document is at `prd-files/PRD.md`.
