import {
  LayoutDashboard,
  Radio,
  List,
  RotateCcw,
  Users,
  MessagesSquare,
  CalendarCheck,
  Clock,
  Package,
  MapPin,
  CalendarRange,
  Bot,
  Library,
  GitBranch,
  Mic,
  Settings2,
  Gauge,
  TrendingUp,
  PhoneCall,
  BadgeCheck,
  Plug,
  Phone,
  MessageCircle,
  CreditCard,
  UsersRound,
  ShieldCheck,
  Receipt,
  ScrollText,
  SlidersHorizontal,
  LifeBuoy,
  Activity,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  badgeClass?: string;
  pulse?: boolean;
}

export interface NavGroup {
  label?: string;
  items: NavItem[];
}

export const sidebarNav: NavGroup[] = [
  {
    items: [{ title: "Overview", href: "/", icon: LayoutDashboard }],
  },
  {
    label: "Live Operations",
    items: [
      { title: "Live Calls", href: "/live", icon: Radio, pulse: true },
      { title: "Call Queue", href: "/live?tab=queue", icon: List, badge: "4" },
      { title: "Callbacks", href: "/live?tab=callbacks", icon: RotateCcw, badge: "32", badgeClass: "amber" },
    ],
  },
  {
    label: "Customers",
    items: [
      { title: "Customers", href: "/customers", icon: Users },
      { title: "Conversations", href: "/calls", icon: MessagesSquare },
    ],
  },
  {
    label: "Business",
    items: [
      { title: "Reservations", href: "/reservations", icon: CalendarCheck },
      { title: "Appointments", href: "/appointments", icon: Clock },
      { title: "Services", href: "/services", icon: Package },
      { title: "Locations", href: "/locations", icon: MapPin },
      { title: "Business Hours", href: "/business-hours", icon: CalendarRange },
    ],
  },
  {
    label: "AI Front Desk",
    items: [
      { title: "AI Receptionist", href: "/ai", icon: Bot },
      { title: "Knowledge Base", href: "/knowledge", icon: Library },
      { title: "Conversation Flows", href: "/flows", icon: GitBranch },
      { title: "Voice & Languages", href: "/ai?tab=voice", icon: Mic },
      { title: "Tools & Permissions", href: "/ai?tab=tools", icon: Settings2 },
    ],
  },
  {
    label: "Analytics",
    items: [
      { title: "Performance", href: "/analytics", icon: Gauge },
      { title: "Revenue", href: "/analytics?tab=revenue", icon: TrendingUp },
      { title: "Call Analytics", href: "/analytics?tab=calls", icon: PhoneCall },
      { title: "AI Quality", href: "/quality", icon: BadgeCheck },
    ],
  },
  {
    label: "Integrations",
    items: [
      { title: "Integrations", href: "/integrations", icon: Plug },
      { title: "Phone Numbers", href: "/phone-numbers", icon: Phone },
      { title: "Messaging", href: "/messaging", icon: MessageCircle },
      { title: "Payments", href: "/payments", icon: CreditCard },
    ],
  },
  {
    label: "Administration",
    items: [
      { title: "Team", href: "/team", icon: UsersRound },
      { title: "Roles & Permissions", href: "/roles", icon: ShieldCheck },
      { title: "Billing", href: "/billing", icon: Receipt },
      { title: "Audit Logs", href: "/audit-logs", icon: ScrollText },
      { title: "Settings", href: "/settings", icon: SlidersHorizontal },
    ],
  },
];

export const sidebarBottomNav: NavItem[] = [
  { title: "Help & Support", href: "/settings?tab=help", icon: LifeBuoy },
  { title: "System Status", href: "/system-status", icon: Activity },
];

export function findActiveHref(pathname: string): string | null {
  if (pathname === "/") return "/";
  let best: string | null = null;
  for (const group of sidebarNav) {
    for (const item of group.items) {
      const base = item.href.split("?")[0];
      if (pathname === base || pathname.startsWith(base + "/")) {
        if (!best || base.length > best.length) best = item.href;
      }
    }
  }
  return best;
}
