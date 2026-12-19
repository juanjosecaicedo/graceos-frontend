import {
  BookOpen,
  Baby,
  BookUser,
  CalendarCog,
  Grid3x3,
  Heart,
  HeartHandshake,
  MessageSquare,
  Notebook,
  Trophy,
  UserCheck,
  Users2,
} from "lucide-react";
import { navGroup, navSubItem } from "../types";

export const pastoralCareGroup = navGroup("pastoral_care", Heart, [
  navSubItem("pastors", "/pastors", BookUser, ["view_pastors"]),
  navSubItem("appointments", "/appointments", CalendarCog, ["view_appointments"]),
  navSubItem("spiritual_tracking", "/spiritual-tracking", Heart, ["view_spiritual_tracking"]),
  navSubItem("pastoral_visits", "/pastoral-visits", UserCheck, ["view_pastoral_visits"]),
]);

export const communityGroup = navGroup("community", HeartHandshake, [
  navSubItem("small_groups", "/small-groups", Users2, ["view_small_groups"]),
  navSubItem("prayer_requests", "/prayer-requests", HeartHandshake, ["view_prayer_requests"]),
  navSubItem("kids_checkin", "/kids-checkin", Baby, ["view_kids_checkin", "operate_kids_checkin"]),
  navSubItem("testimonies", "/testimonies", MessageSquare, ["view_testimonies"]),
  navSubItem("volunteering", "/volunteering", HeartHandshake, ["view_volunteer_opportunities"]),
]);

export const discipleshipGroup = navGroup("discipleship", BookOpen, [
  navSubItem("reading_plans", "/reading-plans", BookOpen, ["view_reading_plans"]),
  navSubItem("daily_challenges", "/daily-challenges", Trophy, ["view_daily_challenges"]),
  navSubItem("word_search", "/word-search", Grid3x3, ["view_word_search"]),
  navSubItem("schools_training", "/schools-training", Notebook, ["view_inventory"]),
]);
