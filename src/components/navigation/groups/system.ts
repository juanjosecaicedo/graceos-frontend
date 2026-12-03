import {
  DatabaseBackup,
  Download,
  FolderOpenIcon,
  LogsIcon,
  Package,
  QrCode,
  Settings,
  Shield,
  Upload,
  User,
} from "lucide-react";
import { navGroup, navSubItem } from "../types";

export const toolsGroup = navGroup("tools", FolderOpenIcon, [
  navSubItem("inventory", "/inventory", Package, ["view_inventory"]),
  navSubItem("storage_manager", "/storage-manager", FolderOpenIcon, ["view_folders"]),
  navSubItem("qr_generator", "/qr-generator", QrCode, ["view_qr_codes"]),
  navSubItem("exports", "/exports", Download, ["view_exports"]),
  navSubItem("imports", "/imports", Upload, ["create_imports"]),
]);

export const administrationGroup = navGroup("administration", Shield, [
  navSubItem("users", "/users", User, ["view_users"]),
  navSubItem("roles", "/roles", Shield, ["view_roles"]),
  navSubItem("audit_logs", "/audit-logs", LogsIcon, ["view_audit_logs"]),
  navSubItem("backups", "/backups", DatabaseBackup, ["view_backups"]),
  navSubItem("settings", "/settings", Settings, ["view_settings"]),
]);
