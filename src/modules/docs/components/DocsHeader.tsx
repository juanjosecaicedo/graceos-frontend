"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Menu } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { DocsSearch } from "./DocsSearch";
import { DocsSidebar } from "./sidebar/DocsSidebar";
import type { DocNavItem, DocSearchItem } from "@/modules/docs/types";

interface DocsHeaderProps {
  navItems: DocNavItem[];
  searchItems: DocSearchItem[];
}

export function DocsHeader({ navItems, searchItems }: DocsHeaderProps) {
  const [open, setOpen] = useState(false);
  const { locale, t } = useTranslation();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center justify-between gap-3 px-4">
        <div className="flex items-center gap-2.5">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="md:hidden"
                aria-label={t("docs.nav.open_menu")}
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SheetHeader className="border-b px-4 py-3">
                <SheetTitle className="flex items-center gap-2 text-base">
                  <BookOpen className="size-4 text-primary" />
                  <span>{t("docs.title")}</span>
                </SheetTitle>
              </SheetHeader>
              <DocsSidebar
                items={navItems}
                onNavigate={() => setOpen(false)}
                className="h-[calc(100vh-3.5rem)]"
              />
            </SheetContent>
          </Sheet>

          <Link
            href={`/${locale}/docs`}
            className="flex items-center gap-2 font-semibold tracking-tight md:w-60"
          >
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <BookOpen className="size-4" />
            </span>
            <span className="hidden sm:inline">{t("docs.brand")}</span>
          </Link>
        </div>

        <div className="flex flex-1 items-center gap-2">
          <DocsSearch items={searchItems} />
          <span className="flex-1" />
          <ThemeToggle />
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href={`/${locale}/dashboard`}>
              {t("docs.go_to_app")}
              <ArrowUpRight data-icon="inline-end" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
