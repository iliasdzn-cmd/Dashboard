import {
  LayoutDashboard,
  CalendarDays,
  Lightbulb,
  Scissors,
  Users,
  StickyNote,
  CheckSquare,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

// Single source of truth for navigation + page titles.
export const NAV: NavItem[] = [
  { to: "/", label: "Overzicht", icon: LayoutDashboard, end: true },
  { to: "/agenda", label: "Agenda", icon: CalendarDays },
  { to: "/onderwerpen", label: "Onderwerpen", icon: Lightbulb },
  { to: "/clips", label: "Clips", icon: Scissors },
  { to: "/contacten", label: "Contacten", icon: Users },
  { to: "/notities", label: "Notities", icon: StickyNote },
  { to: "/taken", label: "Taken", icon: CheckSquare },
  { to: "/instellingen", label: "Instellingen", icon: Settings },
];
