import { type NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const params: Record<string, string | number | string[]> = {};
  if (searchParams.get("page")) params.page = searchParams.get("page")!;
  if (searchParams.get("per_page")) params.per_page = searchParams.get("per_page")!;
  if (searchParams.get("action")) params["action"] = searchParams.get("action")!;
  if (searchParams.get("entity")) params["entity"] = searchParams.get("entity")!;
  if (searchParams.get("success")) params["success"] = searchParams.get("success")!;
  if (searchParams.get("church_id")) params["church_id"] = searchParams.get("church_id")!;
  if (searchParams.get("date_from")) params["date_from"] = searchParams.get("date_from")!;
  if (searchParams.get("date_to")) params["date_to"] = searchParams.get("date_to")!;

  const fieldsAuditLogs = searchParams.getAll("fields[audit_logs]");
  if (fieldsAuditLogs.length) params["fields[audit_logs]"] = fieldsAuditLogs;

  const fieldsUsers = searchParams.getAll("fields[users]");
  if (fieldsUsers.length) params["fields[users]"] = fieldsUsers;

  try {
    const { data } = await api.get("/audit-logs", { params });
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
