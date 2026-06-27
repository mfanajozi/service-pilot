import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { DashboardShell } from "./_components/DashboardShell";

const superAdminNav = [
  { href: "/dashboard",              label: "Dashboard",     icon: "⊞" },
  { href: "/dashboard/tenants",       label: "Businesses",    icon: "🏢" },
  { href: "/dashboard/subscriptions", label: "Subscriptions", icon: "💳" },
  { href: "/dashboard/plans",         label: "Plans",         icon: "📦" },
  { href: "/dashboard/users",         label: "Users",         icon: "👤" },
  { href: "/dashboard/settings",      label: "Settings",      icon: "⚙️" },
];

const platformManagerNav = [
  { href: "/dashboard",              label: "Dashboard",     icon: "⊞" },
  { href: "/dashboard/tenants",       label: "Businesses",    icon: "🏢" },
  { href: "/dashboard/subscriptions", label: "Subscriptions", icon: "💳" },
  { href: "/dashboard/users",         label: "Users",         icon: "👤" },
  { href: "/dashboard/settings",      label: "Settings",      icon: "⚙️" },
];

const tenantNav = [
  { href: "/dashboard",                   label: "Dashboard",   icon: "⊞" },
  { href: "/dashboard/jobs",              label: "Jobs",        icon: "🔧" },
  { href: "/dashboard/bookings",          label: "Bookings",    icon: "📅" },
  { href: "/dashboard/technicians",       label: "Technicians", icon: "👷" },
  { href: "/dashboard/customers",         label: "Customers",   icon: "👥" },
  { href: "/dashboard/service-types",     label: "Services",    icon: "🛠️" },
  { href: "/dashboard/quotes",            label: "Quotes",      icon: "📋" },
  { href: "/dashboard/payments",          label: "Payments",    icon: "💵" },
  { href: "/dashboard/billing",           label: "Billing",     icon: "💳" },
  { href: "/dashboard/settings",          label: "Settings",    icon: "⚙️" },
];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) redirect("/");

  const role = session.user?.role ?? "";
  const isSuperAdmin = role === "super_admin";
  const isPlatformManager = role === "platform_manager";
  const isPlatformUser = isSuperAdmin || isPlatformManager;

  const navItems = isSuperAdmin
    ? superAdminNav
    : isPlatformManager
    ? platformManagerNav
    : tenantNav;

  const platformLabel = isSuperAdmin
    ? "Platform Admin"
    : isPlatformManager
    ? "Platform Manager"
    : undefined;

  return (
    <DashboardShell
      navItems={navItems}
      userName={session.user?.name ?? "User"}
      userEmail={session.user?.email ?? ""}
      role={role}
      isPlatformUser={isPlatformUser}
      platformLabel={platformLabel}
    >
      {children}
    </DashboardShell>
  );
}
