import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  boolean,
  pgEnum,
  integer,
  json,
} from "drizzle-orm/pg-core";

// ─── Enums ───────────────────────────────────────────────────────────────────

export const userRoleEnum = pgEnum("user_role", [
  "super_admin",
  "platform_manager",
  "tenant_admin",
  "technician",
  "customer",
]);

export const tenantStatusEnum = pgEnum("tenant_status", [
  "active",
  "suspended",
  "trial",
]);

export const businessTypeEnum = pgEnum("business_type", [
  "plumbing",
  "electrical",
  "hvac",
  "pest_control",
  "cleaning",
  "landscaping",
  "security",
  "general_maintenance",
  "other",
]);

export const billingCycleEnum = pgEnum("billing_cycle", ["monthly", "annual"]);

export const subscriptionStatusEnum = pgEnum("subscription_status", [
  "trial",
  "active",
  "past_due",
  "suspended",
  "cancelled",
]);

// ─── Plans ───────────────────────────────────────────────────────────────────

export const plans = pgTable("plans", {
  id:                  uuid("id").defaultRandom().primaryKey(),
  name:                varchar("name", { length: 100 }).notNull(),
  slug:                varchar("slug", { length: 50 }).notNull().unique(),
  tagline:             varchar("tagline", { length: 255 }),
  description:         text("description"),
  monthlyPriceCents:   integer("monthly_price_cents").notNull(),  // e.g. 59900 = R599
  annualPriceCents:    integer("annual_price_cents").notNull(),   // monthly equiv when billed annually, e.g. 49900 = R499/mo
  maxUsers:            integer("max_users"),                      // null = unlimited
  maxAdmins:           integer("max_admins"),
  maxTechnicians:      integer("max_technicians"),
  storageLimitGb:      integer("storage_limit_gb"),              // null = unlimited
  maxQuotesPerMonth:   integer("max_quotes_per_month"),          // null = unlimited
  features:            json("features").$type<string[]>().default([]),
  isActive:            boolean("is_active").default(true).notNull(),
  isCustom:            boolean("is_custom").default(false).notNull(),
  isRecommended:       boolean("is_recommended").default(false).notNull(),
  displayOrder:        integer("display_order").default(0).notNull(),
  createdAt:           timestamp("created_at").defaultNow().notNull(),
  updatedAt:           timestamp("updated_at").defaultNow().notNull(),
});

// ─── Subscriptions ───────────────────────────────────────────────────────────

export const subscriptions = pgTable("subscriptions", {
  id:                  uuid("id").defaultRandom().primaryKey(),
  tenantId:            uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  planId:              uuid("plan_id").notNull().references(() => plans.id),
  billingCycle:        billingCycleEnum("billing_cycle").default("monthly").notNull(),
  status:              subscriptionStatusEnum("status").default("trial").notNull(),
  trialEndsAt:         timestamp("trial_ends_at"),
  currentPeriodStart:  timestamp("current_period_start").defaultNow(),
  currentPeriodEnd:    timestamp("current_period_end"),
  cancelledAt:         timestamp("cancelled_at"),
  adminNotes:          text("admin_notes"),
  createdAt:           timestamp("created_at").defaultNow().notNull(),
  updatedAt:           timestamp("updated_at").defaultNow().notNull(),
});

// ─── Tenants ─────────────────────────────────────────────────────────────────

export const tenants = pgTable("tenants", {
  id:              uuid("id").defaultRandom().primaryKey(),
  name:            varchar("name", { length: 255 }).notNull(),
  slug:            varchar("slug", { length: 100 }).notNull().unique(),
  businessType:    businessTypeEnum("business_type").default("other"),
  businessPhone:   varchar("business_phone", { length: 30 }),
  businessEmail:   varchar("business_email", { length: 255 }),
  businessAddress: text("business_address"),
  websiteUrl:      text("website_url"),
  cipcNumber:      varchar("cipc_number", { length: 50 }),
  vatNumber:       varchar("vat_number", { length: 50 }),
  logoUrl:         text("logo_url"),
  primaryColor:    varchar("primary_color", { length: 7 }).default("#0B1F33"),
  accentColor:     varchar("accent_color", { length: 7 }).default("#F59E0B"),
  domain:          varchar("domain", { length: 255 }),
  status:          tenantStatusEnum("status").default("trial").notNull(),
  onboardingDone:  boolean("onboarding_done").default(false).notNull(),
  createdAt:       timestamp("created_at").defaultNow().notNull(),
  updatedAt:       timestamp("updated_at").defaultNow().notNull(),
});

// ─── Users ───────────────────────────────────────────────────────────────────

export const users = pgTable("users", {
  id:            uuid("id").defaultRandom().primaryKey(),
  tenantId:      uuid("tenant_id").references(() => tenants.id, { onDelete: "cascade" }),
  username:      varchar("username", { length: 100 }).notNull().unique(),
  email:         varchar("email", { length: 255 }).notNull().unique(),
  passwordHash:  text("password_hash").notNull(),
  role:          userRoleEnum("role").default("technician").notNull(),
  firstName:     varchar("first_name", { length: 100 }),
  lastName:      varchar("last_name", { length: 100 }),
  phone:         varchar("phone", { length: 30 }),
  bio:           text("bio"),
  avatarUrl:     text("avatar_url"),
  isActive:      boolean("is_active").default(true).notNull(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  createdAt:     timestamp("created_at").defaultNow().notNull(),
  updatedAt:     timestamp("updated_at").defaultNow().notNull(),
  lastLoginAt:   timestamp("last_login_at"),
});

// ─── Service Types ───────────────────────────────────────────────────────────

export const serviceTypes = pgTable("service_types", {
  id:              uuid("id").defaultRandom().primaryKey(),
  tenantId:        uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  name:            varchar("name", { length: 100 }).notNull(),
  description:     text("description"),
  durationMinutes: integer("duration_minutes").default(60),
  priceRands:      integer("price_rands"),
  isActive:        boolean("is_active").default(true).notNull(),
  createdAt:       timestamp("created_at").defaultNow().notNull(),
});

// ─── Bookings ────────────────────────────────────────────────────────────────

export const bookingStatusEnum = pgEnum("booking_status", [
  "pending",
  "confirmed",
  "assigned",
  "in_progress",
  "completed",
  "cancelled",
]);

export const bookings = pgTable("bookings", {
  id:             uuid("id").defaultRandom().primaryKey(),
  tenantId:       uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  customerId:     uuid("customer_id").notNull().references(() => users.id),
  serviceTypeId:  uuid("service_type_id").references(() => serviceTypes.id),
  status:         bookingStatusEnum("status").default("pending").notNull(),
  scheduledAt:    timestamp("scheduled_at"),
  address:        text("address"),
  latitude:       varchar("latitude", { length: 20 }),
  longitude:      varchar("longitude", { length: 20 }),
  notes:          text("notes"),
  referenceNumber: varchar("reference_number", { length: 50 }),
  createdAt:      timestamp("created_at").defaultNow().notNull(),
  updatedAt:      timestamp("updated_at").defaultNow().notNull(),
});

// ─── Type exports ─────────────────────────────────────────────────────────────

export type ServiceType    = typeof serviceTypes.$inferSelect;
export type NewServiceType = typeof serviceTypes.$inferInsert;
export type Booking        = typeof bookings.$inferSelect;
export type NewBooking     = typeof bookings.$inferInsert;
export type BookingStatus  = typeof bookingStatusEnum.enumValues[number];
export type Plan           = typeof plans.$inferSelect;
export type NewPlan        = typeof plans.$inferInsert;
export type Subscription   = typeof subscriptions.$inferSelect;
export type NewSubscription= typeof subscriptions.$inferInsert;
export type Tenant         = typeof tenants.$inferSelect;
export type NewTenant      = typeof tenants.$inferInsert;
export type User           = typeof users.$inferSelect;
export type NewUser        = typeof users.$inferInsert;
export type BusinessType   = typeof businessTypeEnum.enumValues[number];
export type BillingCycle   = typeof billingCycleEnum.enumValues[number];
export type SubscriptionStatus = typeof subscriptionStatusEnum.enumValues[number];
