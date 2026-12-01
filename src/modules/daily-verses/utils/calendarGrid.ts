import type { DailyVerseAssignmentResource } from "../types";

export interface CalendarCell {
  day: number | null;
  dateStr?: string;
}

export function formatLocalDateKey(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function buildMonthGrid(year: number, month: number): {
  daysInMonth: number;
  cells: CalendarCell[];
} {
  const firstDay = new Date(year, month - 1, 1);
  const daysInMonth = new Date(year, month, 0).getDate();
  const startWeekday = (firstDay.getDay() + 6) % 7;
  const mm = String(month).padStart(2, "0");

  const cells: CalendarCell[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push({ day: null });
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, dateStr: `${year}-${mm}-${String(d).padStart(2, "0")}` });
  }
  while (cells.length % 7 !== 0) cells.push({ day: null });

  return { daysInMonth, cells };
}

export function indexAssignmentsByDate(assignments: DailyVerseAssignmentResource[]) {
  const byDate = new Map<string, DailyVerseAssignmentResource>();
  assignments.forEach((item) => {
    const key = item.attributes.active_date || item.attributes.assigned_date;
    if (item.attributes.active_date || !byDate.has(key)) byDate.set(key, item);
  });
  return byDate;
}
