import { CalendarPlus, Church, HandCoins, Newspaper, Receipt, UserPlus, Wrench } from "lucide-react"

export const QUICK_ACTIONS = [
  { key: "add_member", href: "/members", permission: "view_members", icon: UserPlus },
  { key: "create_event", href: "/events", permission: "create_events", icon: CalendarPlus },
  { key: "new_news", href: "/news", permission: "view_news", icon: Newspaper },
  { key: "manage_incomes", href: "/finances/incomes", permission: "view_incomes", icon: HandCoins },
  { key: "manage_services", href: "/services", permission: "view_services", icon: Wrench },
  { key: "manage_expenses", href: "/finances/expenses", permission: "view_expenses", icon: Receipt },
  { key: "churches", href: "/churches", permission: "view_churches", icon: Church },
] as const
