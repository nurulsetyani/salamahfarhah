import type { LucideIcon } from "lucide-react";
import { LayoutDashboard, Users, Package, ClipboardList } from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Jamaah", href: "/jamaah", icon: Users },
  { label: "Paket Umroh", href: "/paket", icon: Package },
  { label: "Pendaftaran", href: "/pendaftaran", icon: ClipboardList },
];
