import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";
import { MemberResource } from "@/modules/members/types/members";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params: Record<string, string | number | string[]> = {
      status: "active",
      is_visitor: 0,
      per_page: 100,
    };

    const search = searchParams.get("search");
    const church_id = searchParams.get("churchId") || searchParams.get("church_id");

    if (search) params.search = search;
    if (church_id) params.church_id = church_id;

    const { data } = await api.get("/members", { params });

    const formattedMembers = data.data.map((member: MemberResource) => ({
      id: member.id,
      first_name: member.attributes.first_name,
      last_name: member.attributes.last_name,
      full_name: `${member.attributes.first_name} ${member.attributes.last_name}`,
      email: member.attributes.email,
      phone: member.attributes.phone,
      spiritual_level: member.attributes.spiritual_level,
      color: member.attributes.color,
    }));

    return NextResponse.json({ data: formattedMembers, total: formattedMembers.length });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
