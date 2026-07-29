"use client"

import { useMemo } from "react"
import { es, enUS } from "date-fns/locale"

import type { EventCalendarI18nOverrides } from "@/components/reui/event-calendar/event-calendar-i18n"
import { useTranslation } from "@/context/i18n-context"

/** Spanish/English labels for the calendar's own chrome (toolbar, view
 *  switcher, agenda), driven by the app dictionaries - not a separate
 *  hardcoded translation table. Date/month names come from `locale` instead
 *  (date-fns formats already localize through it). */
export function useCalendarI18n() {
  const { t, locale } = useTranslation()

  const dateFnsLocale = locale === "es" ? es : enUS

  const i18n = useMemo<EventCalendarI18nOverrides>(
    () => ({
      labels: {
        today: t("calendar.controls.today"),
        previous: t("calendar.controls.previous"),
        next: t("calendar.controls.next"),
        addEvent: t("calendar.controls.add_event"),
        allDay: t("calendar.controls.all_day"),
        noEvents: t("calendar.controls.no_events"),
        loading: t("calendar.controls.loading"),
        selectView: t("calendar.controls.select_view"),
        goToDate: t("calendar.controls.go_to_date"),
        more: (count: number) => t("calendar.controls.more", { count }),
        events: (count: number) =>
          count === 1
            ? t("calendar.controls.events_one")
            : t("calendar.controls.events_other", { count }),
        timeFrom: (time: string) => t("calendar.controls.time_from", { time }),
        timeUntil: (time: string) => t("calendar.controls.time_until", { time }),
      },
      viewNames: {
        month: t("calendar.controls.view_month"),
        week: t("calendar.controls.view_week"),
        day: t("calendar.controls.view_day"),
        days: (count: number) =>
          count === 1
            ? t("calendar.controls.view_days_one")
            : t("calendar.controls.view_days_other", { count }),
        agenda: t("calendar.controls.view_agenda"),
        resource: t("calendar.controls.view_resource"),
      },
      // 24h time reads more naturally than the AM/PM default for es/en-LATAM.
      formats: {
        timeGutter: "HH",
        timeGutterMinute: "HH:mm",
        eventTime: "HH:mm",
      },
    }),
    [t]
  )

  return { locale: dateFnsLocale, i18n }
}
