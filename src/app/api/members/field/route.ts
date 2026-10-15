import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";
import { MemberResource } from "@/modules/members/types/members";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params: Record<string, string | number | string[]> = { per_page: 50 };

    const page = searchParams.get("page");
    const search = searchParams.get("search");
    const status = searchParams.get("status");
    const church_id = searchParams.get("churchId") || searchParams.get("church_id");

    if (page) params.page = page;
    if (search) params.search = search;
    if (status) params.status = status;
    if (church_id) params.church_id = church_id;

    const { data } = await api.get("/members", { params });

    const formattedMembers = data.data.map((member: MemberResource) => ({
      id: Number(member.id),
      full_name: `${member.attributes.first_name} ${member.attributes.last_name}`,
      first_name: member.attributes.first_name,
      last_name: member.attributes.last_name,
      email: member.attributes.email,
      color: member.attributes.color,
      document_type: member.attributes.document_type,
      document_number: member.attributes.document_number,
    }));

    return NextResponse.json({ data: formattedMembers });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}
