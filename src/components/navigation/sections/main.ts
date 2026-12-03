import { Bell, BookOpen, Home, MessageSquare } from "lucide-react";
import type { NavSection } from "../types";

export const mainSection: NavSection = {
  title: "sidebar.sections.main",
  items: [
    {
      title: "sidebar.items.dashboard",
      url: "/dashboard",
      icon: Home,
      permissions: ["view_dashboard"],
    },
    {
      title: "sidebar.items.chat",
      url: "/chat",
      icon: MessageSquare,
      badge: { key: "chat_unread", variant: "default" },
    },
    {
      title: "sidebar.items.notifications",
      url: "/notifications",
      icon: Bell,
      permissions: ["view_notifications"],
    },
    {
      title: "sidebar.items.documentation",
      url: "/docs",
      icon: BookOpen,
    },
  ],
};
