
import {
  LayoutDashboard,
  Target,
  Sparkles,
  PenSquare,
  ShieldCheck,
  CalendarDays,
  History,
  ChartNoAxesCombined,
  Plug,
  Bell,
  Settings
} from "lucide-react";

export const navigation = [
  { name: "Overview", path: "/", icon: LayoutDashboard },
  { name: "Challenge Tracker", path: "/tracker", icon: Target },
  { name: "AI Post Generator", path: "/generator", icon: Sparkles },
  { name: "Content Studio", path: "/studio", icon: PenSquare },
  { name: "Approval Center", path: "/approvals", icon: ShieldCheck },
  { name: "Publishing Calendar", path: "/calendar", icon: CalendarDays },
  { name: "Post History", path: "/history", icon: History },
  { name: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
  { name: "Integrations", path: "/integrations", icon: Plug },
  { name: "Notifications", path: "/notifications", icon: Bell },
  { name: "Settings", path: "/settings", icon: Settings }
];
