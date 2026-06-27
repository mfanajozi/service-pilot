import { config } from "dotenv";
config({ path: ".env.local" });

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

const PLANS = [
  {
    name: "Starter",
    slug: "starter",
    tagline: "The Solo Pilot",
    description: "Best for independent contractors and single-technician businesses.",
    monthlyPriceCents: 59900,   // R599/month
    annualPriceCents:  49900,   // R499/month billed annually
    maxAdmins: 1,
    maxTechnicians: 1,
    maxUsers: 2,
    storageLimitGb: 1,
    maxQuotesPerMonth: 0,       // 0 = not included
    isRecommended: false,
    displayOrder: 1,
    features: [
      "Full online booking with calendar sync",
      "Full job lifecycle management",
      "Admin dashboard with basic reporting",
      "Customer profiles & job history (CRM basics)",
      "Technician PWA (job list, navigation, status updates)",
      "Unlimited email notifications",
      "Community forum & email support (48hr response)",
    ],
  },
  {
    name: "Professional",
    slug: "professional",
    tagline: "The Fleet Lead",
    description: "Best for teams of 2–5 technicians who need digital quotes and photo evidence.",
    monthlyPriceCents: 159900,  // R1,599/month
    annualPriceCents:  129900,  // R1,299/month billed annually
    maxAdmins: 1,
    maxTechnicians: 5,
    maxUsers: 6,
    storageLimitGb: 10,
    maxQuotesPerMonth: 50,
    isRecommended: true,
    displayOrder: 2,
    features: [
      "Everything in Starter",
      "Time-tracking per job",
      "Advanced analytics (job completion rates, revenue trends)",
      "Full CRM with communication logs",
      "50 digital quotes/month (PDF + online acceptance)",
      "10 GB media storage (Before/After images, signatures)",
      "Full white-label (remove Service Pilot branding)",
      "Custom domain support",
      "Technician PWA + signature capture + image upload",
      "Offline mode (load-shedding ready)",
      "SMS & WhatsApp add-ons eligible",
      "Priority email support (24hr) + live chat",
    ],
  },
  {
    name: "Business",
    slug: "business",
    tagline: "The Enterprise Operator",
    description: "Best for established companies with 5–20 technicians running high job volumes.",
    monthlyPriceCents: 399900,  // R3,999/month
    annualPriceCents:  329900,  // R3,299/month billed annually
    maxAdmins: null,
    maxTechnicians: null,
    maxUsers: 20,
    storageLimitGb: 100,        // fair use
    maxQuotesPerMonth: null,    // unlimited
    isRecommended: false,
    displayOrder: 3,
    features: [
      "Everything in Professional",
      "Unlimited quotations (no monthly cap)",
      "Unlimited storage (fair use up to 100 GB)",
      "Geolocation booking verification (fraud prevention)",
      "Custom checklists per job type",
      "Executive reporting + CSV/PDF exports",
      "Advanced CRM with customer segmentation",
      "Full white-label + custom email/SMS templates",
      "Advanced dispatch (Mapbox map + drag-and-drop scheduling)",
      "Basic read-only API (Xero, Sage integrations)",
      "Dedicated account manager + phone support (weekdays, 8am–5pm SAST)",
    ],
  },
  {
    name: "Enterprise",
    slug: "enterprise",
    tagline: "Enterprise Plus / Franchise",
    description: "For large franchises, SaaS resellers, or businesses with 20+ users needing bespoke features.",
    monthlyPriceCents: 850000,  // R8,500/month starting price
    annualPriceCents:  850000,  // custom — same display
    maxAdmins: null,
    maxTechnicians: null,
    maxUsers: null,             // unlimited
    storageLimitGb: null,       // unlimited
    maxQuotesPerMonth: null,
    isRecommended: false,
    isCustom: true,
    displayOrder: 4,
    features: [
      "Everything in Business",
      "Unlimited users (scalable)",
      "Custom feature development",
      "Dedicated database instance",
      "SSO (Single Sign-On) integration",
      "White-label reseller rights",
      "Custom SLA with 99.9% uptime guarantee",
      "On-premise deployment option",
    ],
  },
];

async function seedPlans() {
  console.log("Seeding pricing plans...");

  for (const plan of PLANS) {
    await db
      .insert(schema.plans)
      .values({
        ...plan,
        isActive: true,
        isCustom: plan.isCustom ?? false,
      })
      .onConflictDoNothing();
    console.log(`  ✓ ${plan.name} (${plan.slug})`);
  }

  console.log("Plans seeded.");
}

seedPlans().catch((err) => { console.error(err); process.exit(1); });
