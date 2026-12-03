import {
  Building2,
  ChartNetwork,
  FileTextIcon,
  HandCoins,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { navGroup, navSubItem } from "../types";

export const financesGroup = navGroup("finances", TrendingUp, [
  navSubItem("commercial_users", "/finances/commercial-users", Building2, ["view_finances"]),
  navSubItem("incomes", "/finances/incomes", TrendingUp, ["view_finances"]),
  navSubItem("expenses", "/finances/expenses", TrendingDown, ["view_finances"]),
  navSubItem("donations", "/finances?tab=donations", HandCoins, ["view_donations"]),
  navSubItem("donation_certificates", "/finances/donation-certificates", FileTextIcon, [
    "view_incomes",
    "view_donations",
  ]),
  navSubItem("invoices", "/finances/invoices", FileTextIcon, ["view_invoices"]),
  navSubItem("stats", "/finances/stats", ChartNetwork, ["view_finances"]),
]);
