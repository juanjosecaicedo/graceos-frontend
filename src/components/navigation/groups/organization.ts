import { Building, FileTextIcon, Newspaper, StickerIcon, UserCog } from "lucide-react";
import { navGroup, navSubItem } from "../types";

export const churchNetworkGroup = navGroup("church_network", Building, [
  navSubItem("churches", "/churches", Building, ["view_churches"]),
  navSubItem("districts", "/districts", Building, ["view_districts"]),
  navSubItem("responsibles", "/church-responsibles", UserCog, ["view_church_responsibles"]),
]);

export const communicationGroup = navGroup("communication", Newspaper, [
  navSubItem("news", "/news", Newspaper, ["view_news"]),
  navSubItem("communication_templates", "/communication-templates", FileTextIcon, [
    "view_communication_templates",
  ]),
  navSubItem("stickers", "/stickers", StickerIcon, ["manage_stickers"]),
]);
