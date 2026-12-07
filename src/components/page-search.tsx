"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Search } from "lucide-react"
import { CommandDialog, Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { useTranslation } from "@/context/i18n-context"
import { useSearchablePages } from "@/hooks/use-searchable-pages"

export function PageSearch() {
  const { t, locale } = useTranslation()
  const router = useRouter()
  const pages = useSearchablePages()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return
      event.preventDefault()
      setOpen((value) => !value)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}
        className="flex h-10 w-[260px] items-center gap-2 rounded-[10px] border bg-card px-3 text-[13px] text-muted-foreground max-[759px]:hidden">
        <Search className="size-4" />
        <span className="flex-1 text-left">{t("dashboard.search.button")}</span>
        <kbd className="font-mono text-[11px]">⌘K</kbd>
      </button>
      <CommandDialog open={open} onOpenChange={setOpen} title={t("dashboard.search.button")} description={t("dashboard.search.placeholder")}>
        <Command>
          <CommandInput placeholder={t("dashboard.search.placeholder")} />
          <CommandList>
            <CommandEmpty>{t("dashboard.search.empty")}</CommandEmpty>
            {pages.map((page) => (
              <CommandItem key={page.url} value={`${page.title} ${page.url}`}
                onSelect={() => {
                  setOpen(false)
                  router.push(`/${locale}${page.url}`)
                }}>
                <page.icon className="size-4" />
                {page.title}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}
