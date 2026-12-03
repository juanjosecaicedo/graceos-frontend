import type * as React from "react";

export type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

export interface NavSubItem {
  title: string;
  url: string;
  icon?: React.ElementType;
  permissions?: string[];
  allowSystem?: boolean;
  badge?: { key: string; variant?: BadgeVariant; className?: string };
}

export interface NavItem {
  title: string;
  url?: string;
  icon: React.ElementType;
  permissions?: string[];
  allowSystem?: boolean;
  badge?: { key: string; variant?: BadgeVariant; className?: string };
  items?: NavSubItem[];
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

/** Builds a sidebar sub item using the `sidebar.items.{key}` translation key. */
export const navSubItem = (
  key: string,
  url: string,
  icon: React.ElementType,
  permissions: string[],
): NavSubItem => ({ title: `sidebar.items.${key}`, url, icon, permissions });

/** Builds a collapsible sidebar group using the `sidebar.sections.{key}` translation key. */
export const navGroup = (
  key: string,
  icon: React.ElementType,
  items: NavSubItem[],
): NavItem => ({ title: `sidebar.sections.${key}`, icon, items });
