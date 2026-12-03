import {
  BookMarked,
  Calendar,
  CalendarCog,
  CalendarDays,
  CalendarRange,
  CreditCard,
  Music,
} from "lucide-react";
import { navGroup, navSubItem } from "../types";

export const eventsAgendaGroup = navGroup("events_agenda", Calendar, [
  navSubItem("events", "/events", Calendar, ["view_events"]),
  navSubItem("planning", "/planning", CalendarRange, ["view_events"]),
  navSubItem("calendar", "/calendar", CalendarDays, ["view_events"]),
  navSubItem("eventCollections", "/event-collections", CreditCard, ["view_event_collections"]),
]);

export const worshipGroup = navGroup("worship", Music, [
  navSubItem("services", "/services", CalendarCog, ["view_inventory"]),
  navSubItem("worship", "/worship", Music, ["view_worship", "manage_worship"]),
  navSubItem("sermons", "/sermons", BookMarked, ["view_sermons"]),
]);
