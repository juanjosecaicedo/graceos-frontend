import { Briefcase, CalendarOff, CheckSquare, UserCheck, Users, UsersRound } from "lucide-react";
import { navGroup, navSubItem } from "../types";

export const membershipGroup = navGroup("membership", Users, [
  navSubItem("members", "/members", Users, ["view_members"]),
  navSubItem("attendance", "/attendance", UserCheck, ["view_attendance"]),
  navSubItem("teams", "/teams", UsersRound, ["view_teams"]),
]);

export const staffGroup = navGroup("staff", Briefcase, [
  navSubItem("employees", "/employees", Briefcase, ["view_employees"]),
  navSubItem("absences", "/absences", CalendarOff, ["view_absences"]),
  navSubItem("tasks", "/tasks", CheckSquare, ["view_tasks"]),
]);
